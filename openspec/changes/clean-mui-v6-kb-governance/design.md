# Design: Phase 3 KB Governance Panel (`clean-mui-v6-kb-governance`)

> **Design Ground Truth**: Aligned with `rag_architecture_design.md §4.2` (KB Governance & Index Management — clean MUI v6 data table, `56px` row height, minimal borders, semantic status chips, and `...` action menu).

## Architecture Overview
1. **Governance Columns (`DocumentIndexPanel.jsx`)**:
   - `Owner`: Steward name/avatar fallback (`Unassigned` if null).
   - `Tier & Sensitivity`: `Tier {1|2|3}` + `sensitivity` (`public|internal|confidential|restricted`) subtle `Chip`s.
   - `Freshness`: Displays `certification_expiry` / `last_validated`:
     - `Expired` (`error` outlined chip) when `certification_expiry < now`
     - `Expiring soon` (`warning` outlined chip) when `certification_expiry` is within `7 days`
     - `Fresh` (`success` outlined chip) otherwise.
   - `Index Status`: Semantic `Chip` supporting `INDEXED`, `QUARANTINED`, `PENDING`, `IN_PROGRESS`, `FAILED`, `ARCHIVED`, `SUPERSEDED`.
2. **Row Action Menu (`...`)**:
   - `IconButton` (`MoreVertIcon`, `aria-label="Document actions"`) opening a MUI `Menu` with `Re-certify`, `Re-index`, `Quarantine`, and `Delete` items.
3. **Backend HTTP API Contracts (`src/services/api.js`)**:
   - `recertifyDocument(id, payload)` -> `POST /api/documents/{id}/recertify` (JSON body `{ owner?, sensitivity?, tier? }`)
   - `reindexDocument(id)` -> `POST /api/documents/{id}/reindex`
   - `quarantineDocument(id, reason)` -> `POST /api/documents/{id}/quarantine` (JSON body `{ reason }`)
   - `deleteDocumentIndexLog(id)` -> `DELETE /api/documents/{id}` (existing endpoint)
4. **Visual & Responsive States**:
   - **Breakpoints**: `xs <= 640px` (horizontally scrollable `TableContainer` with sticky first column / compact chips), `sm/md 641–1024px` (full governance columns with `56px` row height), `lg > 1024px` (full width with generous cell padding).
   - **Loading / Empty / Error**: Centered `CircularProgress` during fetch; calm `No indexed documents found` empty state; bordered `Alert` banner with retry action on API failure.
