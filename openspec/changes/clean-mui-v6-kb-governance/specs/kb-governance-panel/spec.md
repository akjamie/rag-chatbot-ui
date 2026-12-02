# Delta Spec: KB Governance Panel

## Purpose
Upgrade `DocumentIndexPanel` to display KB governance metadata (`Owner`, `Tier & Sensitivity`, `Freshness`, semantic `Index Status` chips including `QUARANTINED`) and a per-row `...` action menu (`Re-certify`, `Re-index`, `Quarantine`, `Delete`) backed by explicit HTTP API contracts and responsive visual states.

## ADDED Requirements

### Requirement: Governance Metadata Columns, Freshness Rules, and Semantic Status Chips
`DocumentIndexPanel` SHALL display `Owner`, `Tier & Sensitivity`, `Freshness` (with explicit expiration/warning rules), and `Index Status` chips (including `QUARANTINED` and `INDEXED`) for each document row.

#### Scenario: Quarantined Tier-1 document displays governance badges and expired freshness
- **GIVEN** an index log row with `owner: "alice"`, `tier: 1`, `sensitivity: "restricted"`, `status: "QUARANTINED"`, and `certification_expiry` in the past
- **WHEN** `DocumentIndexPanel` renders the row
- **THEN** it displays `alice`, `Tier 1`, `restricted`, an `Expired` freshness warning chip, and a `QUARANTINED` status chip

**Acceptance criteria**
- [ ] AC1: `DocumentIndexPanel` renders `Owner`, `Tier & Sensitivity`, `Freshness` (`Expired` when `< now`, `Expiring soon` within 7d, `Fresh` otherwise), and `QUARANTINED`/`INDEXED` status chips (test: src/components/management/__tests__/DocumentIndexPanelGovernance.test.jsx)

### Requirement: Per-Row Governance Action Menu and HTTP API Contracts
Each row in `DocumentIndexPanel` SHALL provide a `...` action menu with `Re-certify`, `Re-index`, `Quarantine`, and `Delete` actions mapped to explicit HTTP endpoints in `src/services/api.js`.

#### Scenario: Operator triggers Quarantine or Delete from row menu
- **GIVEN** a rendered document row in `DocumentIndexPanel`
- **WHEN** the operator opens the row action menu and clicks `Quarantine` (or `Re-certify` / `Re-index` / `Delete`)
- **THEN** the corresponding API helper (`POST /api/documents/{id}/quarantine`, `POST /api/documents/{id}/recertify`, `POST /api/documents/{id}/reindex`, or `DELETE /api/documents/{id}`) is invoked

**Acceptance criteria**
- [ ] AC2: Row action menu exposes `Re-certify`, `Re-index`, `Quarantine`, and `Delete` and calls the exact `src/services/api.js` HTTP endpoints (test: src/components/management/__tests__/DocumentIndexPanelGovernance.test.jsx)

### Requirement: Visual Acceptance Criteria (Responsive Layout and Loading/Empty/Error States)
`DocumentIndexPanel` SHALL render cleanly across `xs` (`<= 640px`), `sm/md` (`641–1024px`), and `lg` (`> 1024px`) viewports and handle loading, empty, and error states gracefully.

#### Scenario: Empty, loading, and error states render clearly
- **GIVEN** `getDocumentIndexLogs` is loading, returns `[]`, or rejects with an error
- **WHEN** `DocumentIndexPanel` renders
- **THEN** it displays a loading indicator while fetching, a calm empty-state message for `[]`, and an `Alert` error banner on failure

**Acceptance criteria**
- [ ] AC3: `DocumentIndexPanel` supports responsive horizontal scrolling on mobile (`<= 640px`) and renders loading, empty, and error `Alert` states cleanly (test: src/components/management/__tests__/DocumentIndexPanelGovernance.test.jsx)

## Test Strategy
Vitest + React Testing Library tests in `src/components/management/__tests__/DocumentIndexPanelGovernance.test.jsx` will verify:
1. Governance column rendering (`Owner`, `Tier`, `Sensitivity`, `Expired`/`Expiring soon`/`Fresh`, `QUARANTINED` chip).
2. Row action menu (`Re-certify`, `Re-index`, `Quarantine`, `Delete`) invoking the exact `api.js` HTTP helpers.
3. Loading, empty, error `Alert` states, and responsive rendering.
