# Proposal: Render Live Streaming Execution Trace and Structured Step Detail Drawer

## Problem
1. `ChatArea.jsx` (`renderResponse`) returns `null` when `!message.response`, hiding `ExecutionTracePanel` until the first answer token arrives at the end of the pipeline.
2. `ExecutionTracePanel.jsx`'s right-side slide-out detail drawer dumps raw JSON/Markdown inside `<pre>` blocks, which is hard for end users to read.

## Solution
1. Render the assistant message container and `ExecutionTracePanel` as soon as `message.trace_steps?.length > 0` (even while `message.response` is empty during streaming), showing a subtle live indicator while streaming.
2. Redesign the right-side slide-out drawer in `ExecutionTracePanel.jsx` to render structured, user-friendly cards (Router decision badges, Retrieved Document cards with source/score/snippet, LLM summary), with an optional `Raw JSON` toggle for developers.
