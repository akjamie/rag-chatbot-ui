# chat-history-sse-ui Specification

## Purpose
Consume the backend's Dual-Layer `ConversationMessage` read-model and typed SSE `/chat/stream` protocol safely in `rag-chatbot-ui` with real-time token rendering and `AbortController` cancellation.

## Requirements

### Requirement: Typed SSE Stream Client with Abort Support
`src/services/api.js` SHALL provide `streamChatQuery` using `fetch` and `ReadableStream` to parse named SSE events (`status`, `citations`, `token`, `final`, `error`, `done`) and support cancellation via `AbortSignal`.

#### Scenario: Stream typed SSE events and abort on signal
- **GIVEN** a mocked `fetch` response returning a `ReadableStream` of named SSE events (`status`, `citations`, `token`, `final`, `done`)
- **WHEN** `streamChatQuery` consumes the stream
- **THEN** it invokes `onStatus`, `onCitations`, `onToken`, and `onFinal` callbacks in order, and aborts cleanly when `AbortController.abort()` is triggered.

**Acceptance criteria**
- [ ] AC1: `streamChatQuery` parses `status`, `citations`, `token`, `final`, `error`, and `done` SSE events via `fetch` + `ReadableStream` and supports `AbortSignal` (test: tests/components/ChatHistoryAndSSE.test.jsx)

### Requirement: Safe Dual-Layer History Rendering Without Eval
`ChatArea.jsx` SHALL read `citations`, `suggested_questions`, and `metadata` directly from `getChatHistory` messages without using `eval()`.

#### Scenario: Render reloaded session messages with structured citations
- **GIVEN** `getChatHistory` returns messages with plain-text `response` and structured `citations` / `suggested_questions`
- **WHEN** `ChatArea` loads the session history
- **THEN** it renders the answer and structured citations/suggestions without invoking `eval()`.

**Acceptance criteria**
- [ ] AC2: `ChatArea.jsx` consumes `msg.citations` / `msg.suggested_questions` / `msg.metadata` directly with zero `eval()` calls (test: tests/components/ChatHistoryAndSSE.test.jsx)
