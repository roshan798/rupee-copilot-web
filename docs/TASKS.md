# Tasks

## Done
- [x] Scaffold (Vite, TS strict, Tailwind, ESLint, aliases, env contract)
- [x] Guardrail files (CLAUDE.md, copilot-instructions, .cursor rules, ignore files)
- [x] API layer: client, CSRF, refresh-on-401, envelope + error mapping, typed endpoints, query keys
- [x] Shared UI: DataTable, Modal, Drawer, ConfirmDialog, FormField, CurrencyInput, DatePicker, MonthPicker, StatusBadge, StatCard, PageHeader, ErrorBoundary, ErrorState, EmptyState, toasts
- [x] Logger (env-aware, redacting) + global error handling
- [x] Auth: signup, login, logout, route guards, session expiry handling
- [x] Profile: edit, change password, deactivate
- [x] Admin users: list (server paging/sort), detail drawer, status update, hard delete
- [x] Categories: list by type, create, edit, delete
- [x] Ledger: server paging/sort, month/year/category filters, CRUD, detail drawer, period totals
- [x] Budgets: set/update, status cards (SAFE/WARNING/EXCEEDED), utilization chart
- [x] Dashboard: KPIs, MoM change, category donut (spending/income), top merchants, 6-month income vs expenses, budget utilization
- [x] Recurring Transactions: list, create, edit, pause/resume, delete, and protected `/recurring` navigation
- [x] Notifications: unread count polling, all/unread dropdown, optimistic mark-read actions
- [x] Monthly snapshots: protected `/snapshots` view, newest-first summaries, on-demand detail modal
- [x] AI Copilot: protected `/ai-copilot` SSE-streamed multi-agent chat, backend-generated conversation IDs, and persisted history restore
- [x] AI Copilot Markdown rendering for chat messages
- [x] AI Copilot live and persisted execution-step timelines
- [x] AI Copilot accessible chat layout with desktop history collapsed by default
- [x] Full-height Copilot workspace with header actions and app-wide floating shortcut outside the chat page
- [x] Floating Copilot chat window shares conversation, stream, and pending-action state with the full-page experience
- [x] Copilot AI usage side panel/dialog shows per-user token consumption by period, agent, and model
- [x] AI Copilot conversation sidebar: list, select, and confirm deletion of saved conversations; responsive mobile drawer
- [x] Human-in-the-loop transaction drafts: review, confirm, or cancel; refresh ledger-related queries after confirmation
- [x] Responsive layout + light/dark theme
- [x] `lint`, `typecheck`, `build` pass

## Next
- [ ] Verify end-to-end against the running backend (cookie flags, CSRF cookie name, sortable property names, `percentageUsed` scale)
- [ ] Add `docs/openapi.json` (the contract) and a script to regenerate `src/api/types.ts` from it
- [ ] Unit tests (format/dates/schemas) and Playwright smoke tests for auth + ledger
- [ ] Confirm what the backend does to the session after password change / deactivation and adapt UX

## Stage 6 — AI Copilot
- [x] Multi-agent chat via `POST /api/v1/copilot/ask/stream`, with buffered SSE parsing, token/status streaming, backend-generated conversation IDs, and memory history.
- [x] Conversation restore via `GET /api/v1/copilot/conversations/{conversationId}/messages`.
- [x] HITL transaction draft review and confirm/cancel actions with conflict/expiry handling.
- [ ] Verify end-to-end against the running backend, including conversation restore, action expiry/conflict, and post-confirm query refresh.

## Known gaps
- Email verification / password reset flows: no endpoints.
- Native date input styling varies by browser.
