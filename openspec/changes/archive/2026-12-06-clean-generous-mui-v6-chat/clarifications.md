# Clarifications: clean-generous-mui-v6-chat

> Requirement: "Clean, generous MUI v6 chat layout with collapsible execution path pill, inline citations, Right-Side Evidence Drawer, and structured refusal card"
> Mode: no-grill (self-settled)

## Requirement
"Clean, generous MUI v6 chat layout with collapsible execution path pill, inline citations, Right-Side Evidence Drawer, and structured refusal card"

## Settled decisions
1. **Generous Centered Reading Column**: Constrain assistant/user message stream to `maxWidth: 780px` centered (`mx: 'auto'`), airy `lineHeight: 1.65`, subtle `1px solid` `divider` borders, and calm semantic colors.
2. **Collapsible ExecutionPathPill**: Render a compact single-line pill (`ExecutionPathPill.jsx`) above assistant answers when `trace_summary` or `confidence` is present, expanding on click to show LangGraph execution nodes.
3. **Inline Citation Chips + Right-Side Evidence Drawer**: Render `[1]`, `[2]` citation chips that open a `360px` right-side `Drawer` (`EvidenceDrawer.jsx`) displaying document title, `heading_path`, `page_no`, `snippet`, `last_validated`, `sensitivity`, and safe HTTP(S) source link.
4. **Structured Refusal Card**: When `message.refusal` is non-null, render a calm bordered info/warning card displaying `refusal.reason` and `refusal.code` above any suggested actions.

## Open questions
<!-- (none) -->
