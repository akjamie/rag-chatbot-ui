# Clarifications: modernize-streaming-status-error-ui

## Settled decisions
1. **Debug Mode Activation & Default**: Option A — Add a `Debug Mode` toggle in the UI header/toolbar (defaulting to **ON** in dev mode via `import.meta.env.DEV`, persisted in `localStorage`) that sends `debug: true` in `POST /chat/stream`.
2. **Debug Trace Persistence**: Option A — Keep `traceSteps` in live React turn state for the active session (no DB persistence across full page reloads).
3. **Debug Trace Panel Expansion Behavior**: Option A — Render a compact, modern Trace Header Pill above the assistant response (showing active/last node, model badge, and total latency); **auto-expand on Error**, and toggle expand/collapse on click otherwise to inspect LLM, tool calls, inputs/outputs, and step timings.

## Open questions
None.
