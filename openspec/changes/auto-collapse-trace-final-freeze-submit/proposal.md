# Proposal: Trace Auto-Collapse, Draft-Safe Submit Freeze, and Dynamic Multi-Format Rendering

## Problem
1. `ExecutionTracePanel` stays collapsed during live streaming (when `hasError` is false), and does not automatically collapse after `final` completes.
2. Users cannot see clear draft-safe feedback when typing while a response is generating, and `Enter` key submission should be strictly blocked during `isLoading`.
3. Complex responses containing code blocks, JSON/YAML, Mermaid diagrams, or data tables render as basic Markdown without copy actions, diagram rendering, or error-isolated fallbacks.

## Solution
1. Pass `isStreaming` into `ExecutionTracePanel` so it auto-expands during live streaming and auto-collapses once streaming completes (`final`) unless `hasError` is true.
2. Keep the message composer editable for drafting during `isLoading` while blocking `Enter` / `handleSend` submission and showing a `"Generating… Stop or wait to send"` helper hint.
3. Add `RichMessageContent.jsx` wrapping `ReactMarkdown` (`remark-gfm`) and `mermaid` (`package.json`, `package-lock.json`) with an ErrorBoundary, language-badged code blocks with 1-click Copy, Mermaid diagram rendering (with streaming/error fallback to code), and styled tables.
