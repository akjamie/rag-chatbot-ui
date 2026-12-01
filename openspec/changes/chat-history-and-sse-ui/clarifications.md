# Clarifications: chat-history-and-sse-ui

> Requirement: "Consume the Dual-Layer ChatHistory read-model and Typed SSE Event Stream in rag-chatbot-ui using fetch + ReadableStream + AbortController, removing unsafe eval()."

## Settled decisions
- **SSE Client**: Implement `streamChatQuery(userInput, headers, callbacks, signal)` in `src/services/api.js` using `fetch` + `ReadableStream` to parse named SSE events (`status`, `citations`, `token`, `final`, `error`, `done`).
- **Dual-Layer History Parsing**: In `ChatArea.jsx`, consume `msg.citations`, `msg.suggested_questions`, and `msg.metadata` directly from `GET /chat/histories/{userId}/{sessionId}` and remove the unsafe `eval()` fallback.
- **Clean UI Controls**: Add a quiet streaming status pill and a Stop Generating button wired to `AbortController` in `ChatArea.jsx`.

## Risks
- Legacy database rows may still have stringified JSON in `msg.response`; handle with safe `JSON.parse` fallback (never `eval`).
