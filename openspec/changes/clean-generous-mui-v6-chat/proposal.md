# Proposal: Clean Citations, Execution Trace Pill, and Evidence Drawer UI

## Why
`ChatArea.jsx` currently renders citations as a flat list at the bottom without source snippets or heading breadcrumbs, lacks visibility into LangGraph execution traces (`trace_summary` / `confidence`), and does not render structured `refusal` states cleanly.

## What Changes
- **ExecutionPathPill (`src/components/ExecutionPathPill.jsx`)**: Compact collapsible pill showing engine, source count, and confidence, expanding to show LangGraph node trace.
- **EvidenceDrawer (`src/components/EvidenceDrawer.jsx`)**: `360px` right-side MUI v6 `Drawer` displaying citation title, `heading_path` breadcrumb, `page_no`, highlighted `snippet`, freshness (`last_validated`), `sensitivity` badge, and safe external link.
- **ChatArea Layout & Refusal Card (`src/components/ChatArea.jsx`)**: Centered `maxWidth: 780px` reading column, clickable citation chips opening `EvidenceDrawer`, and structured `refusal` card.
- **Version Bump**: Bump `package.json` to `0.2.0` aligned with backend repos.

## Impact
- Delivers Phase 2 UI (`clean-citations-and-trace-ui`) on React 19 + MUI v6 while preserving SSE streaming and abort behavior.
