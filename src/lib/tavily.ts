import { getTavilyApiKey } from './config/serverRegistry';

interface TavilySearchOptions {
  searchDepth?: 'basic' | 'advanced';
  includeAnswer?: boolean;
  includeRawContent?: boolean;
  maxResults?: number;
}

interface TavilySearchResult {
  title: string;
  url: string;
  content: string;
  score?: number;
}

interface TavilySearchResponse {
  results: TavilySearchResult[];
  query: string;
  answer?: string;
}

export const searchTavily = async (
  query: string,
  opts?: TavilySearchOptions,
): Promise<{ results: TavilySearchResult[] }> => {
  const apiKey = getTavilyApiKey();

  if (!apiKey) {
    throw new Error('Tavily API key is not configured');
  }

  const response = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      api_key: apiKey,
      query,
      search_depth: opts?.searchDepth || 'advanced',
      include_answer: opts?.includeAnswer ?? false,
      include_raw_content: opts?.includeRawContent ?? false,
      max_results: opts?.maxResults || 10,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Tavily API error: ${response.status} - ${errorText}`);
  }

  const data: TavilySearchResponse = await response.json();

  return { results: data.results };
};

export const isTavilyConfigured = (): boolean => {
  const apiKey = getTavilyApiKey();
  return !!apiKey && apiKey.length > 0;
};
