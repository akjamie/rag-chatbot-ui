# Tasks: chat-history-and-sse-ui

## 1. Typed SSE Client & Abort Support
- [x] 1.1 [IMPL] Add `streamChatQuery` to `src/services/api.js` using `fetch`, `ReadableStream`, and `AbortSignal` to parse `status`, `citations`, `token`, `final`, `error`, and `done` events (AC1) verify: `npx vitest run tests/components/ChatHistoryAndSSE.test.jsx`
  - evidence: `parses named SSE events (status, citations, token, final, done) via fetch ReadableStream` -> PASS

## 2. Safe Dual-Layer History & Clean Streaming UI
- [x] 2.1 [IMPL] Update `ChatArea.jsx` to consume `msg.citations`, `msg.suggested_questions`, and `msg.metadata` directly without `eval()`, wire `streamChatQuery`, and add Stop Generating button (`AbortController`) (AC2) verify: `npx vitest run tests/components/ChatHistoryAndSSE.test.jsx`
  - evidence: `loads Dual-Layer getChatHistory messages with citations and suggestions without eval()` -> PASS

## 3. Verification
- [x] 3.1 [TEST] Run `npm test`, `npm run lint`, `npm run build`, and `asdlc test chat-history-and-sse-ui` (AC1, AC2) verify: `npm test && npm run lint && npm run build`
  - evidence: all Vitest tests, ESLint (0 warnings), and Vite build (0 `eval` warnings) pass
