# RupeeCopilot Web

React + TypeScript + Tailwind + Radix frontend for the RupeeCopilot API (personal finance tracker & AI copilot).

## Run
```bash
npm install
cp .env.example .env.local     # optional; defaults work with the backend on :8080
npm run dev                    # http://localhost:5173  (proxies /api → http://localhost:8080)
```
Start the Spring Boot backend first. Sign up → sign in → add transactions.

## AI Copilot
Open **AI Copilot** from the protected app navigation to chat with the multi-agent finance assistant. Conversation IDs are issued by the backend and the active conversation can be restored after a page reload. Transaction drafts are shown for review; they are saved only after you confirm them. The frontend calls the backend through the existing `/api` proxy and does not require additional Copilot environment variables.

## Scripts
| Command | What |
|---|---|
| `npm run dev` | Vite dev server with `/api` proxy |
| `npm run build` | Typecheck + production build to `dist/` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (no `any`, no `console`) |

## Production note
The browser must read the `XSRF-TOKEN` cookie, so serve the SPA and API from one origin (reverse proxy) or a same-site setup. See `docs/ARCHITECTURE.md`.

## Docs
`CLAUDE.md` (rules) · `docs/PRD.md` · `docs/ARCHITECTURE.md` · `docs/TASKS.md`
