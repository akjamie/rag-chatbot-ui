# Proposal: Chat History & Typed SSE Client Integration

## Why
The backend (`rag-chatbot` PR #15) now exposes a Dual-Layer `ConversationMessage` read-model (`citations`, `suggested_questions`, `metadata` alongside plain-text `response`) and a typed SSE `/chat/stream` endpoint (`status`, `citations`, `token`, `final`, `error`, `done`). Currently, `rag-chatbot-ui` uses blocking `axios.post('/chat/completion')` and parses history with an unsafe `eval()` hack.

## What Changes
- **Typed SSE Client (`src/services/api.js`)**: Add `streamChatQuery` using `fetch`, `ReadableStream`, and `AbortController` to parse named SSE events and extract `X-Session-Id` / `X-Request-Id` headers.
- **Clean History & Streaming UI (`src/components/ChatArea.jsx`)**:
  - Remove `eval()` from `loadChatHistory`; read `msg.citations`, `msg.suggested_questions`, and `msg.metadata` directly.
  - Stream tokens live, show a subtle status pill, and provide a Stop Generating button via `AbortController`.

## Capabilities
- **Typed SSE Streaming & Abort Client**: Real-time token/citation/status streaming with user cancellation.
- **Dual-Layer History Consumption**: Safe structured history rendering without `eval()`.

## Impact
- `src/services/api.js`, `src/components/ChatArea.jsx`, `tests/components/ChatHistoryAndSSE.test.jsx`.

## Out of Scope
- Right-side Evidence Drawer & KB Governance Admin Panel (scheduled in Phase 2 `clean-citations-and-trace-ui` and Phase 3).

## Dependencies & Assumptions
- Pairs with `rag-chatbot` `chat-history-and-sse-contract` (PR #15).

## Test Strategy
- `npx vitest run tests/components/ChatHistoryAndSSE.test.jsx` + `npm test` + `npm run build` + `npm run lint`.
