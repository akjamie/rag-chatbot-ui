# Design: Clean Citations & Trace UI (`clean-generous-mui-v6-chat`)

## Component Design
1. **`ExecutionPathPill.jsx`**:
   - Props: `traceSummary` (`{ engine, nodes, doc_count }`), `confidence` (`number`).
   - Renders a quiet bordered pill (`Chip` / `Box` button) showing e.g. `langgraph · 2 sources · 91% confidence`. Clicking toggles `Collapse` showing `nodes.join(' -> ')`.
2. **`EvidenceDrawer.jsx`**:
   - Props: `open`, `citation`, `onClose`.
   - `Drawer anchor="right"` (`width: 360` on desktop, `100%` on `xs`).
   - Shows `title`, `heading_path`, `page_no`, `snippet` in a subtle bordered quote box, `last_validated` & `sensitivity` chips, and safe external link (`http:` / `https:` only).
3. **`ChatArea.jsx`**:
   - Preserves `trace_summary`, `confidence`, and `refusal` in both `loadChatHistory` and `onFinal` SSE handler.
   - Centers message list in `maxWidth: 780px` container.
   - Renders `ExecutionPathPill`, structured `refusal` card (`Alert`/`Paper` with `divider` border), clickable citation chips opening `EvidenceDrawer`, and clean horizontal `suggested_questions` pills (max 3).
