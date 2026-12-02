# Proposal: Clean MUI v6 KB Governance Panel

## Why
`DocumentIndexPanel.jsx` currently displays only basic source, status, and delete controls without surfacing document stewardship (`owner`), classification (`tier`, `sensitivity`), certification freshness, `QUARANTINED` states, or governance lifecycle actions.

## What Changes
- **Governance Columns (`src/components/management/DocumentIndexPanel.jsx`)**: Add `Owner`, `Tier & Sensitivity`, `Freshness`, and semantic `Index Status` (`INDEXED`, `QUARANTINED`, etc.) chips.
- **Row Action Menu (`...`)**: Add a per-row MUI `Menu` for `Re-certify`, `Re-index`, and `Quarantine` actions.
- **API & Tests (`src/services/api.js`, `src/components/management/__tests__/DocumentIndexPanelGovernance.test.jsx`)**: Add governance action helpers and Vitest coverage.

## Impact
- Connects `rag-chatbot-doc-preprocess` Phase 3 governance metadata (`owner`, `tier`, `sensitivity`, `certification_expiry`, `QUARANTINED`) to an operator-friendly MUI v6 panel.
