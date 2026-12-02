# Design: Phase 3 KB Governance Panel (`clean-mui-v6-kb-governance`)

## Architecture Overview
1. **Governance Columns (`DocumentIndexPanel.jsx`)**:
   - `Owner`: Steward name/avatar fallback (`Unassigned` if null).
   - `Tier & Sensitivity`: `Tier {1|2|3}` + `sensitivity` (`public|internal|confidential|restricted`) subtle `Chip`s.
   - `Freshness`: Displays `certification_expiry` / `last_validated` with calm warning badge if expired.
   - `Index Status`: Semantic `Chip` supporting `INDEXED`, `QUARANTINED`, `PENDING`, `IN_PROGRESS`, `FAILED`, `ARCHIVED`, `SUPERSEDED`.
2. **Row Action Menu**:
   - `IconButton` (`MoreVertIcon`, `aria-label="Document actions"`) opening a MUI `Menu` with `Re-certify`, `Re-index`, `Quarantine`, and `Delete` items.
