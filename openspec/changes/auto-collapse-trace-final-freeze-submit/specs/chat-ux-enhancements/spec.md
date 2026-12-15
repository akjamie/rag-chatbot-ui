# Spec: Chat UX Enhancements (Trace Lifecycle, Draft-Safe Freeze, Multi-Format)

## Purpose
Improve Chat UX by auto-expanding/collapsing ExecutionTrace around streaming completion, freezing submission while preserving user drafts, and rendering rich multi-format blocks safely.

## ADDED Requirements

### Requirement: ExecutionTrace auto-expand during streaming and auto-collapse on final
`ExecutionTracePanel` MUST auto-expand while `isStreaming` is `true` and auto-collapse when `isStreaming` transitions to `false` unless `hasError` is `true`.

#### Scenario: Trace expands during streaming and collapses on final
- **GIVEN** `debugMode=true` and `traceSteps` with no errors
- **WHEN** `isStreaming` is `true` and then transitions to `false`
- **THEN** `ExecutionTracePanel` is expanded while streaming and collapses automatically upon completion.

**Acceptance criteria**
- [ ] AC1: `ExecutionTracePanel` auto-expands when `isStreaming=true` and auto-collapses when `isStreaming` becomes `false` without errors (test: src/components/__tests__/ChatUxEnhancements.test.jsx)

### Requirement: Freeze submit during generation while preserving draft input
`ChatArea` MUST keep the input field editable during `isLoading` so users can draft their next message, while blocking `Enter` / form submission until generation finishes or is stopped.

#### Scenario: User types draft while AI is generating
- **GIVEN** `isLoading=true` in `ChatArea`
- **WHEN** the user types in the input and presses `Enter`
- **THEN** the draft text remains in the input and no new `streamChatQuery` request is fired.

**Acceptance criteria**
- [ ] AC2: `ChatArea` keeps the composer editable during `isLoading`, blocks `Enter` submission, and displays a generating hint (test: src/components/__tests__/ChatUxEnhancements.test.jsx)

### Requirement: Dynamic multi-format message rendering with safe fallback
`RichMessageContent` MUST render GFM tables with Copy Markdown, language-badged code blocks with 1-click Copy, and Mermaid diagrams with an ErrorBoundary fallback to raw code.

#### Scenario: Code block and table render with copy controls
- **GIVEN** a Markdown response containing a fenced code block and a GFM table
- **WHEN** `RichMessageContent` renders the message
- **THEN** the code block displays a language badge and Copy button, and the table renders with a Copy Markdown action.

**Acceptance criteria**
- [ ] AC3: `RichMessageContent` renders copyable code blocks, styled GFM tables, and Mermaid diagrams with safe error fallback (test: src/components/__tests__/ChatUxEnhancements.test.jsx)

## Test Strategy
- Vitest tests in `src/components/__tests__/ChatUxEnhancements.test.jsx` covering AC1, AC2, and AC3, plus full `npm test -- --run` regression.
