# Clarifications: clean-mui-v6-kb-governance

> Requirement: "Add clean MUI v6 KB Governance panel in DocumentIndexPanel with Owner, Tier & Sensitivity, Freshness, Index Status chips, and Re-certify/Re-index/Quarantine actions"
> Mode: no-grill (self-settled)

## Requirement
"Add clean MUI v6 KB Governance panel in DocumentIndexPanel with Owner, Tier & Sensitivity, Freshness, Index Status chips, and Re-certify/Re-index/Quarantine actions"

## Settled decisions
1. **Clean Data Table**: Update `DocumentIndexPanel.jsx` to display spacious `56px` rows with minimal `1px solid` `divider` borders and clear typography.
2. **Governance Columns**: Add `Owner` (steward name/avatar), `Tier & Sensitivity` (subtle `Chip`s), `Freshness` (`last_validated` / `certification_expiry` status), and `Index Status` (`PENDING`, `IN_PROGRESS`, `INDEXED`, `FAILED`, `QUARANTINED`, `ARCHIVED`, `SUPERSEDED`) semantic chips.
3. **Action Menu**: Add a clean `...` (`MoreVertIcon`) `Menu` per row with `Re-certify`, `Re-index`, and `Quarantine` actions invoking callback/API hooks cleanly.

## Open questions
<!-- (none) -->
