# Spec: Live Streaming Execution Trace & Structured Detail Drawer

## Purpose
Render live streaming execution trace steps during SSE chat and display structured step cards in the right-side detail drawer.

## ADDED Requirements

### Requirement: Live trace rendering during SSE streaming
`ChatArea.jsx` MUST render `ExecutionTracePanel` whenever `debugMode && message.trace_steps?.length > 0`, even while `message.response` is still empty during SSE streaming.

#### Scenario: Trace nodes appear while answer is still streaming
- **GIVEN** `Debug: ON` and an in-flight streaming message with `response: ""` and `trace_steps: [{ node: "router", phase: "start" }]`
- **WHEN** `ChatArea` renders the conversation
- **THEN** `ExecutionTracePanel` is visible immediately without waiting for the first answer token.

**Acceptance criteria**
- [ ] AC1: `ExecutionTracePanel` renders immediately when `message.trace_steps.length > 0` even if `message.response` is empty (test: src/components/__tests__/ExecutionTraceAndStatus.test.jsx)

### Requirement: Structured step detail drawer
`ExecutionTracePanel.jsx` MUST parse step `input`/`output` payloads into structured UI cards (Retrieved Documents with source + snippet, Router Decision chips, Query/Answer summary) by default, with an optional `Raw JSON` toggle.

#### Scenario: User inspects a retriever step in the right slide-out drawer
- **GIVEN** a `document_retriever` `end` trace step containing JSON documents
- **WHEN** the user clicks the step node
- **THEN** the right-side drawer displays structured document cards (source path and content preview) instead of raw JSON/Markdown `<pre>` text, with a `Raw JSON` toggle available.

**Acceptance criteria**
- [ ] AC2: Right-side drawer renders structured cards for retrieved documents, router decisions, and query/output summaries by default, with a `Raw JSON` toggle (test: src/components/__tests__/ExecutionTraceAndStatus.test.jsx)

## Test Strategy
- Vitest tests in `src/components/__tests__/ExecutionTraceAndStatus.test.jsx` verifying live trace rendering while `response` is empty and structured drawer cards + `Raw JSON` toggle.
