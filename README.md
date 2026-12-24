# rag-chatbot-ui

React 19 + MUI v6 + Vite 6 chat frontend for **`rag-chatbot`** (`AI Chat · AI Workspace`).

> **Status**: Internal Pilot / POC (`v2.1.0`). Core OIDC login, SSE streaming, inline citations, and chat history work end-to-end against `rag-chatbot`.

## Key Features
- **OIDC-Only PKCE (`S256`) Login**: Zero-dependency Web Crypto client (`src/services/oidcAuth.js`) with silent token refresh and single-flight 401 retry. Legacy Demo login has been removed from `LoginPage.jsx`.
- **SSE Streaming Chat (`POST /chat/stream`)**:
  - Single event-driven `ThinkingIndicator` (`Thinking` -> `Searching knowledge base` -> `Searching the web` -> streaming answer).
  - Explicit **`Stop generating`** pill button with real `AbortController` cancellation while keeping the draft input editable.
- **Grounded Citations**:
  - Collapsible **`SourcesBar`** (`View N sources`) expanding to full readable rows with hostname, page number, and external link.
  - Clickable inline `[1]` / `[2]` markers in `RichMessageContent.jsx` opening the right-side **`EvidenceDrawer`** (sanitized HTML / Markdown / JSON / Raw toggle).
- **Multi-Turn Rhythm**:
  - `KEEP EXPLORING` shows at most **2** follow-up suggestions only under the latest completed non-error turn and collapses immediately once the next question is sent.
  - `Style` and `Lang` preferences live in an **`Answer settings`** popover with live status echo and `localStorage` persistence.
- **Admin Developer Trace**: Hidden for regular users; admins can toggle `Developer Trace` from the sidebar account menu and jump to Langfuse.
- **Clean Session Reset**: Clicking **New chat** forces a `ChatArea` remount via `chatResetKey`, clearing messages and `session_id` even from an active new session.

## API Integration
Configured via `.env` (see `.env.example`):

| Purpose | Endpoint |
| --- | --- |
| Send chat (primary, SSE) | `POST /chat/stream` |
| Send chat (legacy sync) | `POST /chat/completion` |
| List sessions | `GET /chat/histories/{user_id}` |
| Load session | `GET /chat/histories/{user_id}/{session_id}` |
| Delete session | `DELETE /chat/histories/{user_id}/{session_id}` |
| Like / Dislike feedback | `PATCH /chat/histories/{user_id}/{session_id}/{request_id}/like` |
| Auth config / profile | `GET /auth/config`, `GET /auth/me` |

Headers sent/handled: `Authorization: Bearer <jwt>`, `X-Session-Id`, `X-Request-Id`, `Idempotency-Key`.

## Local Development
Requires Node `>= 20`.

```powershell
Copy-Item .env.example .env
npm ci
npm run dev -- --host 127.0.0.1 --port 5173
```

## Testing & Build
GitHub Actions CI (`.github/workflows/ci.yml`) runs on every push/PR to `main`:

```powershell
npm test       # Vitest unit & component tests
npm run build  # Vite production build
```

## Current Limitations
- No Playwright browser E2E suite in CI yet (verified manually via Chrome).
- No session search, rename, pin, or Markdown/PDF export yet.
