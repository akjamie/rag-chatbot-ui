# Tasks: clean-mui-v6-kb-governance

- [ ] 1.1 Add governance API action helpers (`recertifyDocument`, `reindexDocument`, `quarantineDocument`) in `src/services/api.js` targeting `POST /api/documents/{id}/recertify`, `/reindex`, and `/quarantine`.
- [ ] 1.2 Update `src/components/management/DocumentIndexPanel.jsx` with `Owner`, `Tier & Sensitivity`, `Freshness` (`Expired`/`Expiring soon`/`Fresh`), `Index Status` chips, `...` action menu (`Re-certify`, `Re-index`, `Quarantine`, `Delete`), and responsive loading/empty/error states.
- [ ] 1.3 Add Vitest tests in `src/components/management/__tests__/DocumentIndexPanelGovernance.test.jsx` and run `npm test` + `npm run build`.
