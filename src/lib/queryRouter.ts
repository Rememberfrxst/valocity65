/**
 * DeSci Query Router
 * 
 * Routes queries to appropriate search backends based on intent:
 * - Exa: Deep semantic research, finding related papers
 * - Tavily: Quick facts, real-time info, structured answers
 * - SearxNG: Alternative sources, suppressed content, foreign research
 * 
 * Can combine multiple backends for comprehensive research.
 */

export type SearchBackend = 'exa' | 'tavily' | 'searxng';

export interface RouteDecision {
  primary: SearchBackend;
  secondary?: SearchBackend[];
  searxngCategories?: string[]; // e.g., ['science', 'scholar'] for academic focus
  exaUseFindSimilar?: boolean;
  reasoning: string;
}

export interface QuerySignals {
  isResearchQuery: boolean;        // Looking for studies/papers
  isAlternativeQuery: boolean;     // Looking for suppressed/alternative content
  isForeignQuery: boolean;         // Looking for non-US/non-Western sources
  isHistoricalQuery: boolean;      // Looking for old/archived content
  isQuickFactQuery: boolean;       // Simple fact lookup
  isCurrentEventsQuery: boolean;   // Recent news/developments
  isMedicalQuery: boolean;         // Health/pharma related
  isControversialQuery: boolean;   // Topics with mainstream narrative conflicts
}

/**
 * Detect query intent signals from the query text
 */
export function detectQuerySignals(query: string): QuerySignals {
  const lowerQuery = query.toLowerCase();
  
  // Research indicators
  const researchKeywords = [
    'study', 'studies', 'research', 'paper', 'papers', 'journal',
    'published', 'findings', 'evidence', 'clinical', 'trial',
    'meta-analysis', 'peer-reviewed', 'systematic review'
  ];
  
  // Alternative/suppressed content indicators
  const alternativeKeywords = [
    'suppressed', 'censored', 'hidden', 'buried', 'deboost',
    'banned', 'removed', 'independent', 'alternative', 'contrarian',
    'what they don\'t', 'mainstream ignores', 'truth about'
  ];
  
  // Foreign/regional indicators
  const foreignKeywords = [
    'russian', 'chinese', 'japanese', 'european', 'german',
    'soviet', 'international', 'foreign', 'non-western',
    'yandex', 'outside us', 'other countries'
  ];
  
  // Historical/archive indicators
  const historicalKeywords = [
    'historical', 'old', 'archived', 'original', 'before',
    'deleted', 'removed', 'memory hole', 'used to say',
    '1950s', '1960s', '1970s', '1980s', '1990s', 'early'
  ];
  
  // Medical/pharma indicators
  const medicalKeywords = [
    'vaccine', 'drug', 'medication', 'pharma', 'fda',
    'side effect', 'adverse', 'treatment', 'therapy',
    'clinical', 'medical', 'health', 'disease', 'condition'
  ];
  
  // Controversial topic indicators
  const controversialKeywords = [
    'vs mainstream', 'contradicts', 'debunk', 'controversy',
    'cover up', 'actually', 'real', 'truth', 'lie',
    'they say', 'official story', 'narrative'
  ];
  
  // Quick fact indicators
  const quickFactKeywords = [
    'what is', 'who is', 'when did', 'where is', 'how many',
    'definition', 'meaning', 'explain briefly', 'quick'
  ];
  
  // Current events indicators
  const currentKeywords = [
    'latest', 'recent', 'today', 'this week', 'this month',
    'breaking', 'news', 'update', 'current', '2026', '2025'
  ];
  
  const hasKeyword = (keywords: string[]) => 
    keywords.some(kw => lowerQuery.includes(kw));
  
  return {
    isResearchQuery: hasKeyword(researchKeywords),
    isAlternativeQuery: hasKeyword(alternativeKeywords),
    isForeignQuery: hasKeyword(foreignKeywords),
    isHistoricalQuery: hasKeyword(historicalKeywords),
    isMedicalQuery: hasKeyword(medicalKeywords),
    isControversialQuery: hasKeyword(controversialKeywords),
    isQuickFactQuery: hasKeyword(quickFactKeywords),
    isCurrentEventsQuery: hasKeyword(currentKeywords),
  };
}

/**
 * Route query to appropriate backend(s) based on detected signals
 */
export function routeQuery(query: string, signals?: QuerySignals): RouteDecision {
  const s = signals || detectQuerySignals(query);
  
  // Priority 1: Alternative/suppressed content → SearxNG first
  if (s.isAlternativeQuery || s.isControversialQuery) {
    return {
      primary: 'searxng',
      secondary: ['exa'],
      searxngCategories: ['general', 'science'],
      reasoning: 'Query seeks alternative/suppressed content - using shadow search + semantic discovery'
    };
  }
  
  // Priority 2: Foreign/historical research → SearxNG (Yandex/Archive)
  if (s.isForeignQuery || s.isHistoricalQuery) {
    return {
      primary: 'searxng',
      secondary: ['exa'],
      searxngCategories: s.isHistoricalQuery ? ['general', 'files'] : ['general', 'science'],
      reasoning: 'Query seeks foreign/historical sources - using regional engines and archives'
    };
  }
  
  // Priority 3: Deep research queries → Exa primary
  if (s.isResearchQuery && !s.isQuickFactQuery) {
    return {
      primary: 'exa',
      secondary: ['searxng'],
      searxngCategories: ['scholar', 'science'],
      exaUseFindSimilar: true,
      reasoning: 'Deep research query - using semantic search with academic databases backup'
    };
  }
  
  // Priority 4: Medical/controversial research → Both Exa and SearxNG
  if (s.isMedicalQuery && (s.isResearchQuery || s.isControversialQuery)) {
    return {
      primary: 'exa',
      secondary: ['searxng'],
      searxngCategories: ['science', 'scholar'],
      exaUseFindSimilar: true,
      reasoning: 'Medical research query - comprehensive search across semantic + academic databases'
    };
  }
  
  // Priority 5: Quick facts / current events → Tavily
  if (s.isQuickFactQuery || s.isCurrentEventsQuery) {
    return {
      primary: 'tavily',
      reasoning: 'Quick fact or current events query - using fast structured search'
    };
  }
  
  // Default: Exa for semantic depth, SearxNG backup
  return {
    primary: 'exa',
    secondary: ['searxng'],
    reasoning: 'General query - using semantic search with alternative sources backup'
  };
}

/**
 * Get a human-readable explanation of why certain backends were chosen
 */
export function explainRouting(decision: RouteDecision): string {
  const backends = [decision.primary, ...(decision.secondary || [])].join(' + ');
  return `Using ${backends}: ${decision.reasoning}`;
}
