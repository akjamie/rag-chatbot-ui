# Tasks: modernize-streaming-status-error-ui

- [x] 1.1 [TEST] Write failing tests for AC1 (`ThinkingIndicator` strips double ellipsis), AC2 (`StreamErrorCard` retry), AC3 (`streamChatQuery` `debug` flag & `onTrace`), AC4 (`ExecutionTracePanel` LLM/tool/timings/I/O + auto-expand on error), and AC5 (hidden when Debug Mode off) (`src/components/__tests__/ExecutionTraceAndStatus.test.jsx`).
  - verify: `npx vitest run src/components/__tests__/ExecutionTraceAndStatus.test.jsx` -> `2 failed | 2 passed` (AC3/AC4 before impl)
- [x] 1.2 [IMPL] Create `src/utils/debugMode.js`, `src/components/ThinkingIndicator.jsx`, `src/components/StreamErrorCard.jsx`, `src/components/ExecutionTracePanel.jsx`, and wire them into `src/services/api.js`, `src/components/TopBar.jsx`, and `src/components/ChatArea.jsx` (`src/components/__tests__/ExecutionTraceAndStatus.test.jsx`).
  - evidence: `npx vitest run src/components/__tests__/ExecutionTraceAndStatus.test.jsx` -> `4 passed`
  - regression: `npm test` -> `Test Files 8 passed (8), Tests 24 passed (24)`; `npm run build` -> `✓ built in 8.81s`
