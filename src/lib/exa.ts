import { getExaApiKey } from './config/serverRegistry';

interface ExaSearchOptions {
  type?: 'neural' | 'keyword' | 'auto';
  useAutoprompt?: boolean;
  numResults?: number;
  includeText?: boolean;
  includeDomains?: string[];
  excludeDomains?: string[];
}

interface ExaSearchResult {
  title: string;
  url: string;
  text?: string;
  score?: number;
  publishedDate?: string;
  author?: string;
}

interface ExaSearchResponse {
  results: ExaSearchResult[];
  autopromptString?: string;
}

interface ExaFindSimilarOptions {
  numResults?: number;
  includeText?: boolean;
  includeDomains?: string[];
  excludeDomains?: string[];
}

const EXA_TIMEOUT_MS = 20000;

/**
 * Perform a semantic/neural search using Exa.ai
 * Best for: deep research, finding conceptually related content
 */
export const searchExa = async (
  query: string,
  opts?: ExaSearchOptions,
): Promise<{ results: ExaSearchResult[] }> => {
  const apiKey = getExaApiKey();

  if (!apiKey) {
    throw new Error('Exa API key is not configured');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), EXA_TIMEOUT_MS);

  try {
    const response = await fetch('https://api.exa.ai/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
      },
      body: JSON.stringify({
        query,
        type: opts?.type || 'neural',
        useAutoprompt: opts?.useAutoprompt ?? true,
        numResults: opts?.numResults || 10,
        contents: {
          text: opts?.includeText ?? true,
        },
        ...(opts?.includeDomains && { includeDomains: opts.includeDomains }),
        ...(opts?.excludeDomains && { excludeDomains: opts.excludeDomains }),
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Exa API error: ${response.status} - ${errorText}`);
    }

    const data: ExaSearchResponse = await response.json();

    return { results: data.results };
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error(
        `Exa search timed out after ${EXA_TIMEOUT_MS / 1000}s`,
      );
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

/**
 * Find pages similar to a given URL using Exa.ai
 * Best for: research chains, finding related sources, expanding on a topic
 */
export const findSimilarExa = async (
  url: string,
  opts?: ExaFindSimilarOptions,
): Promise<{ results: ExaSearchResult[] }> => {
  const apiKey = getExaApiKey();

  if (!apiKey) {
    throw new Error('Exa API key is not configured');
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), EXA_TIMEOUT_MS);

  try {
    const response = await fetch('https://api.exa.ai/findSimilar', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
      },
      body: JSON.stringify({
        url,
        numResults: opts?.numResults || 10,
        contents: {
          text: opts?.includeText ?? true,
        },
        ...(opts?.includeDomains && { includeDomains: opts.includeDomains }),
        ...(opts?.excludeDomains && { excludeDomains: opts.excludeDomains }),
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Exa findSimilar API error: ${response.status} - ${errorText}`);
    }

    const data: ExaSearchResponse = await response.json();

    return { results: data.results };
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error(
        `Exa findSimilar timed out after ${EXA_TIMEOUT_MS / 1000}s`,
      );
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

/**
 * Check if Exa is configured with an API key
 */
export const isExaConfigured = (): boolean => {
  const apiKey = getExaApiKey();
  return !!apiKey && apiKey.length > 0;
};
