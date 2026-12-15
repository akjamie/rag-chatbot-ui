# Spec: Structured User Preferences Selector

## Purpose
Expose safe, enum-bounded response preference controls in the Chat UI without exposing or allowing edits to the core System Prompt.

## ADDED Requirements

### Requirement: Structured preference controls in ChatArea and SSE payload
`ChatArea.jsx` MUST render compact `Style`, `Language`, and `Format` preference selectors (persisted in `localStorage`) and pass `preferences` into `streamChatQuery`.

#### Scenario: User selects concise Chinese table preference and sends a query
- **GIVEN** the user selects `style="concise"`, `language="zh-CN"`, `format="table"` in `ChatArea`
- **WHEN** the user submits a message
- **THEN** `streamChatQuery` receives `{ preferences: { style: "concise", language: "zh-CN", format: "table" } }` in options and includes `preferences` in the `POST /chat/stream` JSON body.

**Acceptance criteria**
- [ ] AC1: `ChatArea` renders `Style`, `Language`, and `Format` selectors and forwards selected `preferences` to `streamChatQuery` (test: src/components/__tests__/UserPreferencesSelector.test.jsx)

## Test Strategy
- Vitest test in `src/components/__tests__/UserPreferencesSelector.test.jsx` verifying preference selection, `localStorage` persistence, and `streamChatQuery` payload forwarding.
