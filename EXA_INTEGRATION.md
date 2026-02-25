# Exa.ai Search Integration

This document describes the Exa.ai search integration added to Perplexica.

## Overview

[Exa.ai](https://exa.ai) provides neural/semantic search capabilities that excel at understanding the meaning behind queries rather than just keyword matching. This makes it particularly powerful for:

- Deep research and finding conceptually related content
- Research chains (finding similar sources to expand on a topic)
- Understanding complex topics with nuanced queries

## Files Added/Modified

### New Files

1. **`/src/lib/exa.ts`** - Exa search client
   - `searchExa(query, options)` - Semantic search
   - `findSimilarExa(url, options)` - Find pages similar to a given URL
   - `isExaConfigured()` - Check if API key is configured

2. **`/src/lib/agents/search/researcher/actions/exaSearch.ts`** - Research action
   - Dedicated action for deep semantic search
   - Supports both queries and "find similar" for research chains

### Modified Files

1. **`/src/lib/config/serverRegistry.ts`**
   - Added `getExaApiKey()` function
   - Reads from `search.exaApiKey` in config

2. **`/src/lib/agents/search/researcher/actions/webSearch.ts`**
   - Updated search priority: Exa > Tavily > SearxNG
   - Added source metadata to results

## Configuration

Add your Exa API key to the config:

```yaml
search:
  exaApiKey: "your-exa-api-key-here"
```

Or via environment variable (if config supports it):
```bash
EXA_API_KEY=your-exa-api-key-here
```

## API Endpoints Used

### Search
- **Endpoint:** `POST https://api.exa.ai/search`
- **Headers:** `x-api-key: <key>`, `Content-Type: application/json`
- **Body:**
  ```json
  {
    "query": "...",
    "type": "neural",
    "useAutoprompt": true,
    "numResults": 10,
    "contents": { "text": true }
  }
  ```
- **Response:** `{ results: [{ title, url, text, score }] }`

### Find Similar
- **Endpoint:** `POST https://api.exa.ai/findSimilar`
- **Headers:** `x-api-key: <key>`, `Content-Type: application/json`
- **Body:**
  ```json
  {
    "url": "...",
    "numResults": 10,
    "contents": { "text": true }
  }
  ```
- **Response:** `{ results: [{ title, url, text, score }] }`

## Search Priority

When performing web searches, the system uses this priority:

1. **Exa** (if configured) - Best for deep research, semantic understanding
2. **Tavily** (if configured) - Good for quick facts, current events
3. **SearxNG** (fallback) - Self-hosted meta-search

## Usage

### Automatic (via webSearch)
If Exa is configured, it will be used automatically for `web_search` actions.

### Dedicated Action (exaSearch)
Use the `exa_search` action for explicit semantic search with:
- `queries`: Array of semantic search queries
- `similarUrls`: Optional URLs to find similar content (research chains)

## Best Practices

- Use natural language queries with Exa (it understands meaning, not just keywords)
- Leverage `findSimilar` to expand research from a good source
- Combine with Tavily for comprehensive coverage (Exa for depth, Tavily for breadth)

## Getting an API Key

1. Sign up at [exa.ai](https://exa.ai)
2. Navigate to your dashboard
3. Generate an API key
4. Add to your Perplexica config
