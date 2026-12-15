# Tasks: auto-collapse-trace-final-freeze-submit

- [x] Update `ExecutionTracePanel.jsx` and `ChatArea.jsx` to auto-expand trace during `isStreaming` and auto-collapse on completion (`!hasError`) (verified: `npm test -- --run` -> AC1 passed in `src/components/__tests__/ChatUxEnhancements.test.jsx`).
- [x] Update `ChatArea.jsx` to keep the composer editable during `isLoading`, block `Enter` / submit, and display a generating hint (verified: `npm test -- --run` -> AC2 passed in `src/components/__tests__/ChatUxEnhancements.test.jsx`).
- [x] Create `RichMessageContent.jsx` with ErrorBoundary, copyable code blocks, Mermaid diagram rendering (with streaming/error fallback), and GFM tables, and wire into `ChatArea.jsx` (verified: `npm test -- --run` -> AC3 passed in `src/components/__tests__/ChatUxEnhancements.test.jsx`).
- [x] [TEST] Add Vitest tests in `src/components/__tests__/ChatUxEnhancements.test.jsx` covering AC1–AC3 and run `npm test -- --run` (verified: 9 files, 30 tests passed).
