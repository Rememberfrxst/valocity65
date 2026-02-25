import { searchSearxng } from '@/lib/searxng';
import { searchTavily, isTavilyConfigured } from '@/lib/tavily';
import { getSearxngURL } from '@/lib/config/serverRegistry';

const websitesForTopic = {
  tech: {
    query: ['technology news', 'latest tech', 'AI', 'science and innovation'],
    links: ['techcrunch.com', 'wired.com', 'theverge.com'],
  },
  finance: {
    query: ['finance news', 'economy', 'stock market', 'investing'],
    links: ['bloomberg.com', 'cnbc.com', 'marketwatch.com'],
  },
  art: {
    query: ['art news', 'culture', 'modern art', 'cultural events'],
    links: ['artnews.com', 'hyperallergic.com', 'theartnewspaper.com'],
  },
  sports: {
    query: ['sports news', 'latest sports', 'cricket football tennis'],
    links: ['espn.com', 'bbc.com/sport', 'skysports.com'],
  },
  entertainment: {
    query: ['entertainment news', 'movies', 'TV shows', 'celebrities'],
    links: ['hollywoodreporter.com', 'variety.com', 'deadline.com'],
  },
};

type Topic = keyof typeof websitesForTopic;

const searchWithTavily = async (query: string) => {
  const result = await searchTavily(query, { maxResults: 10 });
  return result.results.map((r) => ({
    title: r.title,
    url: r.url,
    content: r.content,
  }));
};

const searchWithSearxng = async (query: string) => {
  const result = await searchSearxng(query, {
    engines: ['bing news'],
    pageno: 1,
    language: 'en',
  });
  return result.results;
};

export const GET = async (req: Request) => {
  try {
    const params = new URL(req.url).searchParams;

    const mode: 'normal' | 'preview' =
      (params.get('mode') as 'normal' | 'preview') || 'normal';
    const topic: Topic = (params.get('topic') as Topic) || 'tech';

    const selectedTopic = websitesForTopic[topic];

    // Determine which search backend to use
    const useTavily = isTavilyConfigured();
    const useSearxng = !!getSearxngURL();

    if (!useTavily && !useSearxng) {
      // No search backend configured - return empty results
      return Response.json({ blogs: [] }, { status: 200 });
    }

    let data = [];

    if (mode === 'normal') {
      const seenUrls = new Set();

      if (useTavily) {
        // Use Tavily - search by topic queries
        data = (
          await Promise.all(
            selectedTopic.query.map(async (query) => {
              return await searchWithTavily(query);
            }),
          )
        )
          .flat()
          .filter((item) => {
            const url = item.url?.toLowerCase().trim();
            if (seenUrls.has(url)) return false;
            seenUrls.add(url);
            return true;
          })
          .sort(() => Math.random() - 0.5);
      } else {
        // Use SearxNG
        data = (
          await Promise.all(
            selectedTopic.links.flatMap((link) =>
              selectedTopic.query.map(async (query) => {
                return await searchWithSearxng(`site:${link} ${query}`);
              }),
            ),
          )
        )
          .flat()
          .filter((item) => {
            const url = item.url?.toLowerCase().trim();
            if (seenUrls.has(url)) return false;
            seenUrls.add(url);
            return true;
          })
          .sort(() => Math.random() - 0.5);
      }
    } else {
      // Preview mode
      const randomQuery =
        selectedTopic.query[
          Math.floor(Math.random() * selectedTopic.query.length)
        ];

      if (useTavily) {
        data = await searchWithTavily(randomQuery);
      } else {
        const randomLink =
          selectedTopic.links[
            Math.floor(Math.random() * selectedTopic.links.length)
          ];
        data = await searchWithSearxng(`site:${randomLink} ${randomQuery}`);
      }
    }

    return Response.json(
      {
        blogs: data,
      },
      {
        status: 200,
      },
    );
  } catch (err) {
    console.error(`An error occurred in discover route: ${err}`);
    return Response.json(
      {
        message: 'An error has occurred',
      },
      {
        status: 500,
      },
    );
  }
};
