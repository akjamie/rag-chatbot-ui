# Changelog

## [2.1.0] - 2026-12-24

### Added
- **Collapsible `SourcesBar` & Clickable Inline `[n]` Citations**: Added `src/components/SourcesBar.jsx` (`View N sources` expandable drawer-friendly list with hostnames/pages) and made inline `[1]`/`[2]` markers in `RichMessageContent.jsx` open `EvidenceDrawer` directly (memoized `components` + `isStreamingRef` to avoid detaching buttons on stream completion).
- **Admin Developer Trace Toggle & Langfuse Link**: Added admin-only `Developer Trace` switch and `Observability (Langfuse)` link in sidebar menus (`ChatHistory.jsx`, `StudioSidebar.jsx`).
- **GitHub Actions CI**: Added `.github/workflows/ci.yml` running `npm ci`, `npm test`, and `npm run build` on Node 20.
- **Environment Template**: Added secret-free `.env.example`.

### Changed
- **OIDC-Only Login**: Removed legacy Demo login mode from `src/pages/LoginPage.jsx`.
- **Multi-Turn Chat Rhythm & Readability**: Unified centered axis (`maxWidth: 780`) across chat sub-header, messages, and composer; tuned paragraph spacing/line-height (`1.75`) for long Chinese answers; consolidated duplicate generating messages into a single `ThinkingIndicator` paired with an explicit `Stop generating` pill button.
- **Latest-Turn Follow-Ups & `Answer settings` Popover**: Scoped `KEEP EXPLORING` (max 2 items) to the latest completed non-error turn and folded Style/Language selects into an `Answer settings · Style · Lang` popover with live status echo.
- **Viewport-Safe Toast & Typography**: Switched session deletion toast to viewport `fixed` bottom-center and unified `EvidenceDrawer` typography scale.

### Fixed
- **New Chat Session Reset**: Added `chatResetKey` in `src/pages/ChatPage.jsx` so clicking **New chat** always resets `ChatArea` even when `selectedChat` was already `null`.

## [2.0.0] - 2026-12-21

### Added
- **Zero-Dependency OIDC PKCE (`S256`) Client**: Added `src/services/oidcAuth.js` using Web Crypto (`crypto.subtle`), CSRF `state` validation, `sessionStorage` token storage, and `/auth/me` profile hydration.
- **Silent Token Refresh**: Added proactive `refresh_token` renewal (60s skew) with single-flight concurrency lock and single 401 retry guard in `api.js` and `streamChatQuery`.
- **Profile Menu & Sign Out**: Upgraded `ChatHistory.jsx` bottom-left user card to a clickable account menu displaying user name, email, role badge (`Admin` / `Member`), auth mode (`OIDC` / `Demo`), and `Sign out` (clears OIDC tokens and returns to `/login`).

### Changed
- **Unified Branding (`AI Chat · AI Workspace`)**: Renamed app title, login screen, header, and workspace copy to `AI Chat` under `AI Workspace` with crisp `OIDC` / `Sign in with OIDC` labels.
- **Modernized UI**: Borderless canvas, emerald-teal theme, flat `ExecutionTracePanel` rows, single-surface `StreamErrorCard`, and `X-Request-Id` / `Idempotency-Key` headers.

### Fixed
- Fixed PKCE `state` validation failure caused by `clearOidcSession()` wiping in-flight `oidc_oauth_state` / `oidc_pkce_verifier` on boot (split into `clearAuthTokens()`).
- Rejected stale `demo` users in `localStorage` when backend `/auth/config` reports `oidc_enabled: true`.
- Cleared stale `?code=...` / `?state=...` callback params on errors and guarded `LoginPage` callback against React `StrictMode` double invocation.
- Removed unused legacy `src/components/Login.jsx`.
