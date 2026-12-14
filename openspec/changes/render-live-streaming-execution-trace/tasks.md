# Tasks: render-live-streaming-execution-trace

- [x] Update `ChatArea.jsx` `renderResponse` so `message.trace_steps?.length > 0` renders `ExecutionTracePanel` live while `message.response` is streaming (verified: `npm test -- --run` -> 8 files, 27 passed; `src/components/__tests__/ExecutionTraceAndStatus.test.jsx`).
- [x] Update `ExecutionTracePanel.jsx` right-side slide-out drawer to render structured cards (Retrieved Documents, Router Decision, Query/Output) with a `Raw JSON` toggle (verified: `npm test -- --run` -> 7/7 passed in `src/components/__tests__/ExecutionTraceAndStatus.test.jsx`).
- [x] [TEST] Run Vitest unit tests (`npm test -- --run`) and verify all 27 tests pass (verified: `npm test -- --run` -> 27 passed).
