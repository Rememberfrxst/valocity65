import db from '@/lib/db';
import { chats, messages } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export const GET = async (
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  try {
    const { id } = await params;
    const isInternal = req.headers.get('x-internal') === 'true';

    const chatExists = await db.query.chats.findFirst({
      where: eq(chats.id, id),
    });

    if (!chatExists) {
      return Response.json({ message: 'Chat not found' }, { status: 404 });
    }

    if (!isInternal && !chatExists.shared) {
      return Response.json({ message: 'Chat not found' }, { status: 404 });
    }

    const chatMessages = await db.query.messages.findMany({
      where: eq(messages.chatId, id),
    });

    // Strip heavy content from chunks to avoid sending 10s of MB to the browser.
    // The frontend only uses metadata (url, title) for sources and research steps.
    const trimChunk = (chunk: any) => ({
      content: '',
      metadata: chunk.metadata,
    });

    const trimmedMessages = chatMessages.map((msg: any) => ({
      ...msg,
      responseBlocks: (msg.responseBlocks || []).map((block: any) => {
        if (block.type === 'source') {
          return {
            ...block,
            data: block.data.map(trimChunk),
          };
        }
        if (block.type === 'research') {
          return {
            ...block,
            data: {
              subSteps: block.data.subSteps.map((step: any) => {
                if (
                  step.type === 'search_results' ||
                  step.type === 'reading'
                ) {
                  return {
                    ...step,
                    reading: step.reading.map(trimChunk),
                  };
                }
                if (step.type === 'upload_search_results') {
                  return {
                    ...step,
                    results: step.results.map(trimChunk),
                  };
                }
                return step;
              }),
            },
          };
        }
        return block;
      }),
    }));

    return Response.json(
      {
        chat: chatExists,
        messages: trimmedMessages,
      },
      { status: 200 },
    );
  } catch (err) {
    console.error('Error in getting chat by id: ', err);
    return Response.json(
      { message: 'An error has occurred.' },
      { status: 500 },
    );
  }
};

export const DELETE = async (
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) => {
  try {
    const isInternal = req.headers.get('x-internal') === 'true';
    if (!isInternal) {
      return Response.json({ message: 'Not authorized' }, { status: 403 });
    }

    const { id } = await params;

    const chatExists = await db.query.chats.findFirst({
      where: eq(chats.id, id),
    });

    if (!chatExists) {
      return Response.json({ message: 'Chat not found' }, { status: 404 });
    }

    await db.delete(chats).where(eq(chats.id, id)).execute();
    await db.delete(messages).where(eq(messages.chatId, id)).execute();

    return Response.json(
      { message: 'Chat deleted successfully' },
      { status: 200 },
    );
  } catch (err) {
    console.error('Error in deleting chat by id: ', err);
    return Response.json(
      { message: 'An error has occurred.' },
      { status: 500 },
    );
  }
};
