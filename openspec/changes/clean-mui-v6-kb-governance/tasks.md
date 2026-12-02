# Tasks: clean-mui-v6-kb-governance

- [x] 1.1 Add governance API action helpers (`recertifyDocument`, `reindexDocument`, `quarantineDocument`) in `src/services/api.js` targeting `POST /api/documents/{id}/recertify`, `/reindex`, and `/quarantine`. (test: src/components/management/__tests__/DocumentIndexPanelGovernance.test.jsx)
- [x] 1.2 Update `src/components/management/DocumentIndexPanel.jsx` with `Owner`, `Tier & Sensitivity`, `Freshness` (`Expired`/`Expiring soon`/`Fresh`), `Index Status` chips, `...` action menu (`Re-certify`, `Re-index`, `Quarantine`, `Delete`), and responsive loading/empty/error states. (test: src/components/management/__tests__/DocumentIndexPanelGovernance.test.jsx)
- [x] 1.3 Add Vitest tests in `src/components/management/__tests__/DocumentIndexPanelGovernance.test.jsx` and run `npm test` + `npm run build`. (test: src/components/management/__tests__/DocumentIndexPanelGovernance.test.jsx)
