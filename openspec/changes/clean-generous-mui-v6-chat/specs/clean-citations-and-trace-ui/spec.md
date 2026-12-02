# Delta Spec: Clean Citations & Trace UI

## Purpose
Upgrade the chat workspace to a clean, generous MUI v6 layout with a collapsible LangGraph execution path pill, clickable citation chips opening a right-side Evidence Drawer, and a structured refusal card.

## ADDED Requirements

### Requirement: Collapsible Execution Path Pill
Assistant messages with `trace_summary` or `confidence` SHALL render a compact collapsible `ExecutionPathPill` above the response body.

#### Scenario: User expands execution path pill
- **GIVEN** an assistant message with `trace_summary: { engine: "langgraph", nodes: ["retrieve", "generate", "postprocess"], doc_count: 2 }` and `confidence: 0.91`
- **WHEN** the user clicks the `ExecutionPathPill`
- **THEN** the pill expands to display the node sequence `retrieve -> generate -> postprocess`

**Acceptance criteria**
- [ ] AC1: `ExecutionPathPill` renders summary metadata and toggles node trace on click (test: src/components/__tests__/CleanCitationsAndTrace.test.jsx)

### Requirement: Right-Side Evidence Drawer for Citations
Clicking a citation chip in `ChatArea` SHALL open the `360px` right-side `EvidenceDrawer` showing document title, `heading_path`, `page_no`, and `snippet`.

#### Scenario: User clicks citation chip to inspect evidence
- **GIVEN** an assistant message with a citation containing `title`, `heading_path`, `page_no`, and `snippet`
- **WHEN** the user clicks the citation chip
- **THEN** `EvidenceDrawer` opens and displays the citation's `heading_path`, `page_no`, and `snippet`

**Acceptance criteria**
- [ ] AC2: `EvidenceDrawer` displays `title`, `heading_path`, `page_no`, `snippet`, `sensitivity`, and `last_validated` when opened from a citation chip (test: src/components/__tests__/CleanCitationsAndTrace.test.jsx)

### Requirement: Structured Refusal Card
When an assistant message includes a non-null `refusal` object, `ChatArea` SHALL render a calm bordered refusal card explaining the refusal reason.

#### Scenario: Insufficient evidence refusal renders structured card
- **GIVEN** an assistant message with `refusal: { code: "INSUFFICIENT_EVIDENCE", reason: "Insufficient verified evidence in Tier 1 sources." }`
- **WHEN** `ChatArea` renders the message
- **THEN** a structured refusal card displays the refusal reason and code

**Acceptance criteria**
- [ ] AC3: `ChatArea` renders the structured refusal card when `message.refusal` is present (test: src/components/__tests__/CleanCitationsAndTrace.test.jsx)

## Test Strategy
Vitest + React Testing Library tests in `src/components/__tests__/CleanCitationsAndTrace.test.jsx` will verify:
1. `ExecutionPathPill` summary text and click-to-expand node trace.
2. `EvidenceDrawer` rendering `heading_path`, `page_no`, and `snippet`.
3. `ChatArea` opening `EvidenceDrawer` on citation click and rendering structured `refusal` cards.
