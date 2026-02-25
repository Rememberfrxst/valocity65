import z from 'zod';
import { ResearchAction } from '../../types';
import { searchExa, findSimilarExa, isExaConfigured } from '@/lib/exa';
import { Chunk, SearchResultsResearchBlock } from '@/lib/types';

const actionSchema = z.object({
  type: z.literal('exa_search'),
  queries: z
    .array(z.string())
    .describe('An array of semantic search queries for deep research.'),
  similarUrls: z
    .array(z.string())
    .optional()
    .describe('Optional URLs to find similar content for (research chains).'),
});

const exaSearchPrompt = `
Use this tool for deep semantic/neural search when you need to find conceptually related content.
Exa excels at understanding the meaning behind queries rather than just keyword matching.

Best use cases:
- Finding in-depth research papers or articles
- Discovering conceptually related content
- Research chains (find similar sources to expand on a topic)

You can provide:
- queries: Up to 3 semantic search queries
- similarUrls: Optional URLs to find similar content (great for research chains)

Your queries should be natural language descriptions of what you're looking for.
For example: "recent advances in quantum computing error correction" rather than "quantum computing error correction 2024".

Use this alongside web_search for comprehensive research:
- Exa for deep, semantic understanding
- web_search for quick facts and current events
`;

const exaSearchAction: ResearchAction<typeof actionSchema> = {
  name: 'exa_search',
  schema: actionSchema,
  getToolDescription: () =>
    'Use this tool for deep semantic/neural search to find conceptually related content. Best for research, finding similar sources, and understanding complex topics.',
  getDescription: () => exaSearchPrompt,
  enabled: (config) =>
    config.sources.includes('web') &&
    config.classification.classification.skipSearch === false &&
    isExaConfigured(),
  execute: async (input, additionalConfig) => {
    input.queries = input.queries.slice(0, 3);
    const similarUrls = input.similarUrls?.slice(0, 2) || [];

    const researchBlock = additionalConfig.session.getBlock(
      additionalConfig.researchBlockId,
    );

    if (researchBlock && researchBlock.type === 'research') {
      researchBlock.data.subSteps.push({
        id: crypto.randomUUID(),
        type: 'searching',
        searching: [...input.queries, ...similarUrls.map(u => `similar:${u}`)],
      });

      additionalConfig.session.updateBlock(additionalConfig.researchBlockId, [
        {
          op: 'replace',
          path: '/data/subSteps',
          value: researchBlock.data.subSteps,
        },
      ]);
    }

    const searchResultsBlockId = crypto.randomUUID();
    let searchResultsEmitted = false;

    let results: Chunk[] = [];

    const search = async (q: string) => {
      const res = await searchExa(q);
      const resultChunks: Chunk[] = res.results.map((r) => ({
        content: r.text || r.title,
        metadata: {
          title: r.title,
          url: r.url,
          score: r.score,
          source: 'exa',
        },
      }));

      results.push(...resultChunks);

      if (
        !searchResultsEmitted &&
        researchBlock &&
        researchBlock.type === 'research'
      ) {
        searchResultsEmitted = true;

        researchBlock.data.subSteps.push({
          id: searchResultsBlockId,
          type: 'search_results',
          reading: resultChunks,
        });

        additionalConfig.session.updateBlock(additionalConfig.researchBlockId, [
          {
            op: 'replace',
            path: '/data/subSteps',
            value: researchBlock.data.subSteps,
          },
        ]);
      } else if (
        searchResultsEmitted &&
        researchBlock &&
        researchBlock.type === 'research'
      ) {
        const subStepIndex = researchBlock.data.subSteps.findIndex(
          (step) => step.id === searchResultsBlockId,
        );

        const subStep = researchBlock.data.subSteps[
          subStepIndex
        ] as SearchResultsResearchBlock;

        subStep.reading.push(...resultChunks);

        additionalConfig.session.updateBlock(additionalConfig.researchBlockId, [
          {
            op: 'replace',
            path: '/data/subSteps',
            value: researchBlock.data.subSteps,
          },
        ]);
      }
    };

    const findSimilar = async (url: string) => {
      const res = await findSimilarExa(url);
      const resultChunks: Chunk[] = res.results.map((r) => ({
        content: r.text || r.title,
        metadata: {
          title: r.title,
          url: r.url,
          score: r.score,
          source: 'exa-similar',
          similarTo: url,
        },
      }));

      results.push(...resultChunks);

      if (researchBlock && researchBlock.type === 'research') {
        const subStepIndex = researchBlock.data.subSteps.findIndex(
          (step) => step.id === searchResultsBlockId,
        );

        if (subStepIndex !== -1) {
          const subStep = researchBlock.data.subSteps[
            subStepIndex
          ] as SearchResultsResearchBlock;

          subStep.reading.push(...resultChunks);

          additionalConfig.session.updateBlock(additionalConfig.researchBlockId, [
            {
              op: 'replace',
              path: '/data/subSteps',
              value: researchBlock.data.subSteps,
            },
          ]);
        }
      }
    };

    // Execute searches in parallel
    await Promise.all([
      ...input.queries.map(search),
      ...similarUrls.map(findSimilar),
    ]);

    return {
      type: 'search_results',
      results,
    };
  },
};

export default exaSearchAction;
