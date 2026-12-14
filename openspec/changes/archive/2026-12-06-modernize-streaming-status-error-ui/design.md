# Technical Design: modernize-streaming-status-error-ui

## Architecture & Component Interaction

```mermaid
flowchart LR
    TopBar["TopBar / Debug Toggle (localStorage)"] -->|debug: boolean| ChatArea["ChatArea.jsx"]
    ChatArea -->|streamChatQuery(input, headers, callbacks, signal, debug)| API["api.js SSE Parser"]
    API -->|onStatus| ChatArea
    API -->|onTrace| ChatArea
    API -->|onToken / onFinal / onError| ChatArea
    ChatArea -->|Standard Mode| Think["ThinkingIndicator (Shimmer Pill, no double ...)"]
    ChatArea -->|Debug Mode| Trace["ExecutionTracePanel (Accordion: LLM, Tool, I/O, ms)"]
    ChatArea -->|Error| Err["StreamErrorCard (Stage badge + Retry + Auto-expand Trace)"]
```

## Interface Contracts

### `streamChatQuery` (`src/services/api.js`)
- Sends `{ user_input: userInput, debug: Boolean(debug) }` to `POST /chat/stream`.
- Parses `event: trace` frames and invokes `callbacks.onTrace(traceEvt)`.

### `TraceStep` Shape (Client State, `trace.v1`)
```ts
interface TraceStep {
  schema_version?: string; // "trace.v1"
  trace_id: string;
  node: string;          // 'router' | 'retriever' | 'llm' | 'error'
  phase: 'start' | 'end' | 'error';
  model?: string | null;
  tool?: string | null;
  input?: unknown;
  output?: unknown;
  duration_ms?: number;
  request_id?: string | null;
}
```

## UI/UX Design Specifications

### Design Direction & Domain Tone
- Clean, high-clarity AI developer & knowledge-workspace aesthetic (inspired by modern conversational AI workspaces and trace inspectors): crisp 1px hairline borders, subtle surface elevation, monospace badges for models/tools/timings, and zero decorative clutter.

### Concrete Palette & Typography
- Light Mode Tokens:
  - `--surface-card`: `#FFFFFF`
  - `--surface-subtle`: `#F8FAFC`
  - `--border-hairline`: `#E2E8F0`
  - `--accent-primary`: `#2563EB`
  - `--text-primary`: `#0F172A`
  - `--text-secondary`: `#475569`
  - `--status-error`: `#DC2626` (surface `#FEF2F2`, border `#FECACA`)
- Dark Mode Tokens:
  - `--surface-card`: `#0F172A`
  - `--surface-subtle`: `#1E293B`
  - `--border-hairline`: `#334155`
  - `--accent-primary`: `#60A5FA`
- Typography: System UI sans (`Inter, system-ui, sans-serif`) for prose; monospace (`JetBrains Mono, ui-monospace, monospace`) for model names, tool names, latency (`ms`), and JSON I/O payloads.

### Responsive Breakpoints & Layout
- Mobile (`<= 640px`): Trace summary pill wraps badges cleanly; JSON I/O blocks scroll horizontally within `max-width: 100%`.
- Tablet (`641px–1024px`) & Desktop (`> 1024px`): Aligned within the assistant message column (`max-width: 780px`), 12px–16px border-radius, 1px hairline border.

### 5 Mandatory States
1. **Default**: Compact collapsed Trace Header Pill in Debug Mode (showing route/model/latency); clean assistant bubble in Standard Mode.
2. **Hover / Focus**: `150ms ease` border-color/background shift on Trace Header Pill and Retry button, with visible `:focus-visible` outline.
3. **Loading / Streaming**: Shimmer-animated status pill with stripped trailing ellipsis (`label.replace(/\.+$/, '')`) + smooth animated indicator (no `... ...` duplication).
4. **Empty State**: Trace panel hidden when `debugMode === false` or `traceSteps.length === 0`; `"No tool inputs/outputs recorded"` when a step has empty payload.
5. **Error State**: `<StreamErrorCard />` with stage label, sanitized message, and `Retry` button; in Debug Mode, `<ExecutionTracePanel />` auto-expands to highlight the failing step.
