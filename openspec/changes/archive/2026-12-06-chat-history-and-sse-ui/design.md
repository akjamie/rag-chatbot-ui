# Technical Design: Chat History & Typed SSE Client Integration

## Architecture & Component Interaction
```mermaid
flowchart LR
    ChatArea["ChatArea.jsx"] -->|"streamChatQuery + AbortSignal"| ApiJS["src/services/api.js"]
    ApiJS -->|"POST /chat/stream (fetch ReadableStream)"| Backend["rag-chatbot /stream"]
    Backend -->|"event: status/citations/token/final/done"| ApiJS
    ApiJS -->|"onStatus / onCitations / onToken / onFinal"| ChatArea
    ChatArea -->|"getChatHistory"| HistoryAPI["GET /chat/histories/{user}/{session}"]
```

## Interface Contracts & Schemas
- `streamChatQuery(userInput, headers, { onStatus, onCitations, onToken, onFinal, onError }, signal)` parses `event: <name>\ndata: <payload>\n\n` chunks.
- `ConversationMessage` fields: `{ request_id, session_id, user_input, response, citations[], suggested_questions[], metadata{}, liked }`.

## Security & Operational NFRs
- Zero `eval()` usage in `src/components/ChatArea.jsx` (eliminates Vite build warning & XSS risk).
- Clean `AbortController` cancellation on user Stop click or unmount.

## Out of Scope
- Right-side Evidence Drawer (Phase 2).

## Test Strategy
- `tests/components/ChatHistoryAndSSE.test.jsx` (Vitest + mocked `fetch` `ReadableStream`).
