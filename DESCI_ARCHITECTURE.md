# DeSci Research Tool Architecture

## Overview

This Perplexica fork is designed for **decentralized science research**, prioritizing:
- Finding research that mainstream search engines suppress or deboost
- Accessing foreign/regional research (Russian, European, Asian studies)
- Retrieving archived/historical content that's been "memory-holed"
- Deep semantic discovery of related research
- Uncensored synthesis without corporate guardrails

## Search Backends

### 1. Exa.ai (Semantic Search)
- **Purpose**: Deep research discovery via embeddings
- **Strengths**: 
  - Finds conceptually related papers even without keyword matches
  - "Find Similar" surfaces research networks from a single paper
  - 94.9% accuracy on complex reasoning
- **Use cases**: 
  - "Studies showing X causes Y"
  - Finding related research across disciplines
  - Discovering suppressed papers through conceptual similarity

### 2. Tavily (Fast Structured Search)
- **Purpose**: Quick facts and real-time information
- **Strengths**:
  - Fast, pre-processed for LLMs
  - Good for current events
  - Structured output, minimal post-processing
- **Use cases**:
  - Quick fact verification
  - Current news/developments
  - Baseline "mainstream narrative" reference

### 3. SearxNG (Shadow/Alternative Search)
- **Purpose**: Access sources mainstream engines hide
- **Configured engines**:
  
  **Tier 1 - Alternative Sources**:
  - Yandex (Russian research, content Google hides)
  - Brave (less censored)
  - Archive.org (memory-holed content)
  - Qwant (EU-based, different bias)
  
  **Tier 2 - Academic Databases**:
  - PubMed (direct medical/bio research)
  - arXiv (preprints)
  - Semantic Scholar (AI-powered academic)
  - BASE (300M+ documents)
  - OpenAlex (open scholarly catalog)
  - CrossRef (DOI/citations)
  
  **Tier 3 - General Alternative**:
  - DuckDuckGo
  - Mojeek (independent UK engine)
  - Startpage
  
  **DISABLED**:
  - All Google engines (deliberately deboosted)

## Query Routing

The system automatically routes queries based on detected intent:

| Query Type | Primary Backend | Secondary | Example |
|------------|-----------------|-----------|---------|
| Alternative/suppressed | SearxNG | Exa | "suppressed vaccine research" |
| Foreign research | SearxNG (Yandex) | Exa | "Russian studies on fasting" |
| Historical/archived | SearxNG (Archive.org) | Exa | "1970s cancer research before chemo" |
| Deep research | Exa | SearxNG | "meta-analyses on statin risks" |
| Medical research | Exa + SearxNG | - | "independent studies mRNA safety" |
| Quick facts | Tavily | - | "what is the FDA approval process" |
| Current events | Tavily | - | "latest clinical trials 2026" |

## LLM Configuration

**Primary Model**: Grok 4.1 Fast (via OpenRouter)
- Uncensored, will discuss controversial research
- Fast for interactive use

**Alternative Models**:
- Grok 4.1 (full, for deep analysis)
- Dolphin 2.9.2 (via Venice, explicitly uncensored)
- Kimi K2.5

## File Structure

```
/src/lib/
├── exa.ts              # Exa.ai client
├── tavily.ts           # Tavily client  
├── searxng.ts          # SearxNG client
├── queryRouter.ts      # Intelligent query routing
└── config/
    └── serverRegistry.ts  # API key management

/src/lib/agents/search/researcher/actions/
├── webSearch.ts        # Main search action (uses router)
├── exaSearch.ts        # Exa-specific action with FindSimilar
└── academicSearch.ts   # Academic database search

/searxng/
└── settings.yml        # DeSci engine configuration
```

## API Keys Required

Set in config or environment:
- `OPENROUTER_API_KEY` - For Grok/uncensored models ✅
- `TAVILY_API_KEY` - For fast structured search ✅
- `EXA_API_KEY` - For semantic/neural search (add when available)
- `VENICE_API_KEY` - For Dolphin/uncensored models ✅

## Rebuild Instructions

After making changes:
```bash
cd ~/.openclaw/workspace/perplexica
docker build -t perplexica-desci:latest .
docker stop perplexica && docker rm perplexica
docker run -d -p 3000:3000 -v perplexica-data:/home/perplexica/data --name perplexica perplexica-desci:latest
```

## Philosophy

This tool is built on the premise that:
1. Big Tech search deliberately surfaces pharma-friendly, establishment-aligned research
2. Independent and foreign research is systematically deboost or hidden
3. Historical research that contradicts current narratives gets "memory-holed"
4. Semantic search can find what keyword censorship tries to hide
5. Uncensored AI synthesis is necessary to discuss findings without guardrails

The goal is **epistemic freedom** - access to all research, not just what gatekeepers approve.
