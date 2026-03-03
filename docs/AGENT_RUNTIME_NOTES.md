## VRTX Runtime Notes (MVP)

This file is optimized for future coding agents working on VRTX's chat lifecycle.

### Core Lifecycle (Frontend)

- Source of truth: `src/lib/hooks/useChat.tsx`
- Chat stream state is exposed via `streamStatus`:
  - `phase`: `idle | starting | classifying | researching | synthesizing | streaming | finalizing | completed | cancelled | error`
  - `progress`: 0-100
  - `label`: user-facing status line
- Stop/cancel API:
  - `canStopGeneration`
  - `stopMessageGeneration()`
  - active request uses `AbortController` per message

### Streaming Transport Contract

- Backend route: `src/app/api/chat/route.ts`
- Stream message types now include:
  - `status` (phase updates)
  - `block`
  - `updateBlock`
  - `researchComplete`
  - `messageEnd`
  - `error`
- Frontend parser expects NDJSON lines (`\n`-delimited JSON).

### Search Mode UX Mapping

UI labels in `src/components/MessageInputActions/Optimization.tsx`:

- `speed` -> `Quick Answer`
- `balanced` -> `Smart Search`
- `quality` -> `Deep Research` (flagship)
- `llm-only` -> `Direct Model`

Backend mode keys stay unchanged for compatibility.

### Home Navigation Behavior

- Chat provider is global in `src/app/layout.tsx`.
- Route `/` must reset prior chat state.
- Reset logic is handled in `useChat.tsx` via pathname-aware effect.

### Hypothesis Test Mode

- Prompt assembly: `src/lib/prompts/search/writer.ts`
- Activation is inferred from user query/instructions phrases such as:
  - `hypothesis testing`
  - `assume this is true`
  - `reverse-engineer the proof`
  - `go wild`
  - `treat this as true`
- When active, response instructions require:
  - explicit axioms
  - mechanistic chain
  - assumptions
  - fastest confirm/refute experiments

### Performance Levers (MVP)

- Research iteration cap: `src/lib/agents/search/researcher/index.ts`
  - speed: 2
  - balanced: 4
  - quality: 8
- Quality-mode prompt no longer hard-forces extremely long output.

### Verification Checklist for Future Changes

1. `pnpm typecheck` (or project equivalent)
2. `pnpm test` (or targeted tests)
3. `pnpm build`
4. Manual stream test:
   - send query
   - verify status/progress changes
   - click Stop and confirm stream halts cleanly
   - click Home and confirm clean new-chat screen
