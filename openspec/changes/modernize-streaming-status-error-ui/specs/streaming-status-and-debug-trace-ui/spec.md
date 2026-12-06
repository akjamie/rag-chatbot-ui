# Specification: streaming-status-and-debug-trace-ui

## Purpose
Modernize the streaming status and error UI in `rag-chatbot-ui` for Standard Mode and add an expandable Debug Mode Execution Trace panel displaying LLM models, tool calls, inputs/outputs, and step timings.

## ADDED Requirements

### Requirement: Modern Streaming Status & Error Presentation
The chat workspace MUST render a modernized `<ThinkingIndicator />` without duplicate trailing ellipses (`... ...`) and a modernized `<StreamErrorCard />` with clear stage context and a working retry action across desktop and mobile viewports.

#### Scenario: Streaming status renders cleanly without double ellipsis
- **GIVEN** the backend emits `event: status` with `{"step": "retrieving", "label": "Searching knowledge sources..."}`
- **WHEN** `ChatArea` renders the streaming indicator
- **THEN** the rendered text strips duplicate ellipses (never showing `... ...`) inside a hairline-bordered shimmer/pulse status pill

**Acceptance criteria**
- [ ] AC1: `<ThinkingIndicator />` renders `Searching knowledge sources` without `... ...` duplication (test: src/components/__tests__/ExecutionTraceAndStatus.test.jsx)
- [ ] AC2: `<StreamErrorCard />` renders the sanitized error message and triggers `onRetry` when `Retry` is clicked (test: src/components/__tests__/ExecutionTraceAndStatus.test.jsx)

### Requirement: Debug Mode Toggle & Expandable Execution Trace Panel
The UI MUST provide a `Debug Mode` toggle (defaulting to ON in dev mode, persisted in `localStorage`) that passes `debug: true` to `/chat/stream` and renders an expandable `<ExecutionTracePanel />` on assistant turns showing LLM model, tool calls, inputs/outputs, and step timings, auto-expanding on error.

#### Scenario: User expands Execution Trace in Debug Mode and sees LLM/Tool details
- **GIVEN** `Debug Mode` is enabled and `/chat/stream` emits `event: trace` frames for `router`, `document_retriever`, and `llm`
- **WHEN** the user clicks the Trace Header Pill on the assistant turn
- **THEN** `<ExecutionTracePanel />` expands to display each step's node/tool name, model badge, `duration_ms`, and expandable `input` / `output` payloads

#### Scenario: Execution Trace auto-expands on streaming error in Debug Mode
- **GIVEN** `Debug Mode` is enabled and `/chat/stream` emits a `trace` error frame followed by `event: error`
- **WHEN** the error state renders
- **THEN** `<ExecutionTracePanel />` is automatically expanded to show the failing node alongside `<StreamErrorCard />`

**Acceptance criteria**
- [ ] AC3: `streamChatQuery` sends `debug: true` when Debug Mode is enabled and invokes `onTrace` for `event: trace` SSE frames (test: src/components/__tests__/ExecutionTraceAndStatus.test.jsx)
- [ ] AC4: `<ExecutionTracePanel />` displays LLM model, tool name, `duration_ms`, and `input`/`output` details when expanded, and auto-expands when any step has `phase === 'error'` (test: src/components/__tests__/ExecutionTraceAndStatus.test.jsx)
- [ ] AC5: When `Debug Mode` is disabled, `<ExecutionTracePanel />` is not rendered and `debug: false` is sent (test: src/components/__tests__/ExecutionTraceAndStatus.test.jsx)

## Constraints & NFRs
- Responsive across mobile (`<= 640px`), tablet (`641px–1024px`), and desktop (`> 1024px`) without horizontal page overflow.
- Supports both light and dark MUI themes with WCAG AA text contrast.

## Out of Scope
- Backend persistence of `traceSteps` across full browser reloads.

## Test Strategy
- Vitest + React Testing Library component tests in `src/components/__tests__/ExecutionTraceAndStatus.test.jsx` covering `<ThinkingIndicator />`, `<StreamErrorCard />`, `<ExecutionTracePanel />`, and `streamChatQuery` `event: trace` parsing.
