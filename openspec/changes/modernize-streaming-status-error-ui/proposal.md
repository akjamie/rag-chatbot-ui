# Proposal: modernize-streaming-status-error-ui

## Why
Current streaming and error UI in `rag-chatbot-ui` (`src/components/ChatArea.jsx`) feels dated and opaque:
1. The thinking indicator renders a flat `AI` text avatar and `#f8fafc` box with a double ellipsis bug (`Searching knowledge sources... ...`) because backend `status.label` ends with `...` while JSX appends three `.typing-dot` spans.
2. Error states render a bare red `!` icon and flat pink box without stage context or diagnostic visibility.
3. Only a single `streamStatus` string is retained, overwriting prior steps and hiding which LLM model, tools, inputs/outputs, and latencies executed during a turn.

## What Changes
- Fix the double-ellipsis bug and replace the flat thinking/error boxes with modern `<ThinkingIndicator />` and `<StreamErrorCard />` components using refined surface borders, subtle shimmer/pulse states, stage labels, and crisp iconography.
- Add a `Debug Mode` toggle (defaulting to ON in dev mode, persisted in `localStorage`) in `TopBar` / chat workspace, passed as `debug` in `streamChatQuery` (`src/services/api.js`) with `event: trace` SSE parsing.
- Add an expandable `<ExecutionTracePanel />` attached to assistant turns in Debug Mode: shows a compact summary pill (status, route, model, total duration) that auto-expands on error and expands on click to reveal per-step LLM, tool calls, JSON inputs/outputs, and timings.

## Capabilities
- `streaming-status-and-debug-trace-ui`: Modernized streaming status/error UI for Standard Mode and expandable Execution Trace Inspector for Debug Mode.

## Impact
- `src/services/api.js` (`streamChatQuery` `debug` flag and `event: trace` parsing)
- `src/components/TopBar.jsx` (or `ChatArea.jsx` debug toggle)
- `src/components/ChatArea.jsx`
- New components: `src/components/ThinkingIndicator.jsx`, `src/components/ExecutionTracePanel.jsx`, `src/components/StreamErrorCard.jsx`
- Component/unit tests under `src/` (`vitest`)

## Out of Scope
- Persisting debug traces in backend database across full page reloads.

## Dependencies & Assumptions
- Coordinates with sibling backend change `fix-reactagent-tooldescription-args-mism` in `rag-chatbot` emitting `event: trace` when `debug: true`.
- Works gracefully when `event: trace` is absent (Standard Mode or older backend).
