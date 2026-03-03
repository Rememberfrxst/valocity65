import { ResearcherOutput, SearchAgentInput } from './types';
import SessionManager from '@/lib/session';
import { classify } from './classifier';
import Researcher from './researcher';
import { getWriterPrompt } from '@/lib/prompts/search/writer';
import { WidgetExecutor } from './widgets';
import db from '@/lib/db';
import { chats, messages } from '@/lib/db/schema';
import { and, eq, gt } from 'drizzle-orm';
import { TextBlock } from '@/lib/types';

class SearchAgent {
  async searchAsync(session: SessionManager, input: SearchAgentInput) {
    const exists = await db.query.messages.findFirst({
      where: and(
        eq(messages.chatId, input.chatId),
        eq(messages.messageId, input.messageId),
      ),
    });

    if (!exists) {
      await db.insert(messages).values({
        chatId: input.chatId,
        messageId: input.messageId,
        backendId: session.id,
        query: input.followUp,
        createdAt: new Date().toISOString(),
        status: 'answering',
        responseBlocks: [],
      });
    } else {
      await db
        .delete(messages)
        .where(
          and(eq(messages.chatId, input.chatId), gt(messages.id, exists.id)),
        )
        .execute();
      await db
        .update(messages)
        .set({
          status: 'answering',
          backendId: session.id,
          responseBlocks: [],
        })
        .where(
          and(
            eq(messages.chatId, input.chatId),
            eq(messages.messageId, input.messageId),
          ),
        )
        .execute();
    }

    // LLM-only mode: skip classification and search entirely
    const isLlmOnly = input.config.mode === 'llm-only';

    session.emit('data', {
      type: 'status',
      phase: 'classifying',
    });

    const classification = isLlmOnly
      ? {
          classification: {
            skipSearch: true,
            personalSearch: false,
            academicSearch: false,
            discussionSearch: false,
            showWeatherWidget: false,
            showStockWidget: false,
            showCalculationWidget: false,
          },
          standaloneFollowUp: input.followUp,
        }
      : await classify({
          chatHistory: input.chatHistory,
          enabledSources: input.config.sources,
          query: input.followUp,
          llm: input.config.llm,
        });

    const widgetPromise = isLlmOnly
      ? Promise.resolve([])
      : WidgetExecutor.executeAll({
          classification,
          chatHistory: input.chatHistory,
          followUp: input.followUp,
          llm: input.config.llm,
        }).then((widgetOutputs) => {
          widgetOutputs.forEach((o) => {
            session.emitBlock({
              id: crypto.randomUUID(),
              type: 'widget',
              data: {
                widgetType: o.type,
                params: o.data,
              },
            });
          });
          return widgetOutputs;
        });

    let searchPromise: Promise<ResearcherOutput> | null = null;

    if (!classification.classification.skipSearch) {
      session.emit('data', {
        type: 'status',
        phase: 'researching',
      });

      const researcher = new Researcher();
      searchPromise = researcher.research(session, {
        chatHistory: input.chatHistory,
        followUp: input.followUp,
        classification: classification,
        config: input.config,
      });
    }

    const [widgetOutputs, searchResults] = await Promise.all([
      widgetPromise,
      searchPromise,
    ]);

    session.emit('data', {
      type: 'researchComplete',
    });

    session.emit('data', {
      type: 'status',
      phase: 'synthesizing',
    });

    // Truncate each result content and limit total context to ~40k chars (~10k tokens)
    // Conservative limit for smaller context models like GLM 4.7 Flash
    const MAX_RESULT_CHARS = 4000; // Max chars per result
    const MAX_TOTAL_CHARS = 40000; // Max total context chars
    
    let totalChars = 0;
    const truncatedFindings = searchResults?.searchFindings
      .map((f, index) => {
        const truncatedContent = f.content.length > MAX_RESULT_CHARS 
          ? f.content.slice(0, MAX_RESULT_CHARS) + '...[truncated]'
          : f.content;
        return { ...f, content: truncatedContent, index };
      })
      .filter((f) => {
        if (totalChars >= MAX_TOTAL_CHARS) return false;
        totalChars += f.content.length;
        return true;
      }) || [];

    const finalContext = truncatedFindings
      .map((f) => `<result index=${f.index + 1} title=${f.metadata.title}>${f.content}</result>`)
      .join('\n');

    const widgetContext = widgetOutputs
      .map((o) => {
        return `<result>${o.llmContext}</result>`;
      })
      .join('\n-------------\n');

    const finalContextWithWidgets = `<search_results note="These are the search results and assistant can cite these">\n${finalContext}\n</search_results>\n<widgets_result noteForAssistant="Its output is already showed to the user, assistant can use this information to answer the query but do not CITE this as a souce">\n${widgetContext}\n</widgets_result>`;

    const writerPrompt = getWriterPrompt(
      finalContextWithWidgets,
      input.config.systemInstructions,
      input.followUp,
      input.config.mode,
    );
    
    // Debug: log context sizes
    console.log(`[Writer] Mode: ${input.config.mode}`);
    console.log(`[Writer] Final context chars: ${finalContext.length}`);
    console.log(`[Writer] Writer prompt chars: ${writerPrompt.length}`);
    console.log(`[Writer] Chat history messages: ${input.chatHistory.length}`);
    
    // Limit chat history to prevent context overflow
    const limitedHistory = input.chatHistory.slice(-10);
    
    const answerStream = input.config.llm.streamText({
      messages: [
        {
          role: 'system',
          content: writerPrompt,
        },
        ...limitedHistory,
        {
          role: 'user',
          content: input.followUp,
        },
      ],
    });

    let responseBlockId = '';

    try {
    session.emit('data', {
      type: 'status',
      phase: 'streaming',
    });

    for await (const chunk of answerStream) {
      if (!responseBlockId) {
        const block: TextBlock = {
          id: crypto.randomUUID(),
          type: 'text',
          data: chunk.contentChunk,
        };

        session.emitBlock(block);

        responseBlockId = block.id;
      } else {
        const block = session.getBlock(responseBlockId) as TextBlock | null;

        if (!block) {
          continue;
        }

        block.data += chunk.contentChunk;

        session.updateBlock(block.id, [
          {
            op: 'replace',
            path: '/data',
            value: block.data,
          },
        ]);
      }
    }

    session.emit('data', {
      type: 'status',
      phase: 'finalizing',
    });

    session.emit('end', {});
    console.log(`[Writer] Streaming completed successfully`);
    } catch (error) {
      console.error(`[Writer] Error during streaming:`, error);
      // Emit an error block so the UI knows something went wrong
      session.emitBlock({
        id: crypto.randomUUID(),
        type: 'text',
        data: `\n\n**Error:** ${error instanceof Error ? error.message : 'Unknown error occurred during response generation'}`,
      });
      session.emit('end', {});
    }

    await db
      .update(messages)
      .set({
        status: 'completed',
        responseBlocks: session.getAllBlocks(),
      })
      .where(
        and(
          eq(messages.chatId, input.chatId),
          eq(messages.messageId, input.messageId),
        ),
      )
      .execute();
  }
}

export default SearchAgent;
