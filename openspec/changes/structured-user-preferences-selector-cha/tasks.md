# Tasks: structured-user-preferences-selector-cha

- [x] Update `streamChatQuery` in `src/services/api.js` to include `preferences` in the `POST /chat/stream` payload when provided (verified: `npm test -- --run` -> `UserPreferencesSelector.test.jsx` passed).
- [x] Add compact `Style`, `Language`, and `Format` preference selectors in `src/components/ChatArea.jsx` (persisted in `localStorage`) (verified: `npm test -- --run` -> `UserPreferencesSelector.test.jsx` passed).
- [x] [TEST] Add Vitest tests in `src/components/__tests__/UserPreferencesSelector.test.jsx` and run `npm test -- --run` (verified: full suite passed).
