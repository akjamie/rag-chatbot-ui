# Tasks: clean-generous-mui-v6-chat

- [x] 1.1 Create `src/components/ExecutionPathPill.jsx` for collapsible LangGraph node trace and confidence display. (test: src/components/__tests__/CleanCitationsAndTrace.test.jsx)
- [x] 1.2 Create `src/components/EvidenceDrawer.jsx` (`360px` right-side MUI Drawer) showing citation title, `heading_path`, `page_no`, `snippet`, `last_validated`, `sensitivity`, and safe link. (test: src/components/__tests__/CleanCitationsAndTrace.test.jsx)
- [x] 1.3 Update `src/components/ChatArea.jsx` with centered `780px` reading column, `ExecutionPathPill`, structured `refusal` card, clickable citation chips opening `EvidenceDrawer`, and clean `suggested_questions` pills. (test: src/components/__tests__/CleanCitationsAndTrace.test.jsx)
- [x] 1.4 Add Vitest tests in `src/components/__tests__/CleanCitationsAndTrace.test.jsx` and run `npm test` + `npm run build`. Verified: `5 test files, 17 passed` and `vite build` succeeded.
