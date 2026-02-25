# Perplexica Uncensored Configuration

## Summary
Configured Perplexica for uncensored operation with alternative search engines and LLM backends.

## Changes Made

### 1. SearxNG Search Engines (`/etc/searxng/settings.yml`)
- **Prioritized**: Brave, Yandex, DuckDuckGo (weights 1.0-1.5)
- **Disabled**: All Google engines (search, images, news, videos, scholar)
- **Kept**: Bing, Qwant, Wikipedia, WolframAlpha, GitHub, StackOverflow, arXiv

### 2. LLM Providers (`/home/perplexica/data/config.json`)
Added two OpenAI-compatible providers:

#### OpenRouter (Uncensored)
- Grok 2 (`x-ai/grok-2-1212`)
- Grok 2 Vision (`x-ai/grok-2-vision-1212`)
- DeepSeek V3 (`deepseek/deepseek-chat`)
- DeepSeek R1 (`deepseek/deepseek-r1`)
- Llama 3.3 70B (`meta-llama/llama-3.3-70b-instruct`)
- Qwen 2.5 72B (`qwen/qwen-2.5-72b-instruct`)
- Mistral Large (`mistralai/mistral-large-2411`)

#### Venice AI (Uncensored)
- Llama 3.3 70B
- Llama 3.1 405B
- Dolphin 2.9.2 (explicitly uncensored fine-tune)
- Nous Hermes 3 70B

## API Keys Used
Both keys were found in the environment:
- `OPENROUTER_API_KEY`: ✅ Configured
- `VENICE_API_KEY`: ✅ Configured

## Access
- Web UI: http://localhost:3000
- Go to Settings to select a model from "OpenRouter (Uncensored)" or "Venice AI (Uncensored)"

## Notes
- Container restarted to apply changes
- SearxNG now avoids Google for searches
- For best uncensored results, use Grok 2 or Dolphin models
- DeepSeek models are generally permissive but may have some limitations

## Persistence
If the container is rebuilt, you'll need to re-apply configs. Consider mounting these as volumes:
```yaml
volumes:
  - ./searxng/settings.yml:/etc/searxng/settings.yml
  - ./data/config.json:/home/perplexica/data/config.json
```
