# Delta Spec: KB Governance Panel

## Purpose
Upgrade `DocumentIndexPanel` to display KB governance metadata (`Owner`, `Tier & Sensitivity`, `Freshness`, semantic `Index Status` chips including `QUARANTINED`) and a per-row `...` action menu (`Re-certify`, `Re-index`, `Quarantine`).

## ADDED Requirements

### Requirement: Governance Metadata Columns and Semantic Status Chips
`DocumentIndexPanel` SHALL display `Owner`, `Tier & Sensitivity`, `Freshness`, and `Index Status` chips (including `QUARANTINED` and `INDEXED`) for each document row.

#### Scenario: Quarantined Tier-1 document displays governance badges
- **GIVEN** an index log row with `owner: "alice"`, `tier: 1`, `sensitivity: "restricted"`, and `status: "QUARANTINED"`
- **WHEN** `DocumentIndexPanel` renders the row
- **THEN** it displays `alice`, `Tier 1`, `restricted`, and a `QUARANTINED` status chip

**Acceptance criteria**
- [ ] AC1: `DocumentIndexPanel` renders `Owner`, `Tier & Sensitivity`, `Freshness`, and `QUARANTINED`/`INDEXED` status chips (test: src/components/management/__tests__/DocumentIndexPanelGovernance.test.jsx)

### Requirement: Per-Row Governance Action Menu
Each row in `DocumentIndexPanel` SHALL provide a `...` action menu with `Re-certify`, `Re-index`, and `Quarantine` actions.

#### Scenario: Operator triggers Quarantine from row menu
- **GIVEN** a rendered document row in `DocumentIndexPanel`
- **WHEN** the operator opens the row action menu and clicks `Quarantine`
- **THEN** the quarantine governance action handler is invoked for that document

**Acceptance criteria**
- [ ] AC2: Row action menu exposes `Re-certify`, `Re-index`, and `Quarantine` and invokes the corresponding handler (test: src/components/management/__tests__/DocumentIndexPanelGovernance.test.jsx)

## Test Strategy
Vitest + React Testing Library tests in `src/components/management/__tests__/DocumentIndexPanelGovernance.test.jsx` will verify governance column rendering (`Owner`, `Tier`, `Sensitivity`, `QUARANTINED` chip) and row action menu clicks (`Re-certify`, `Re-index`, `Quarantine`).
