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
- [x] AI Copilot demo: protected `/ai-copilot` mock-only chat and simulated pipeline trace (no backend calls)
- [x] Responsive layout + light/dark theme
- [x] `lint`, `typecheck`, `build` pass

## Next
- [ ] Verify end-to-end against the running backend (cookie flags, CSRF cookie name, sortable property names, `percentageUsed` scale)
- [ ] Add `docs/openapi.json` (the contract) and a script to regenerate `src/api/types.ts` from it
- [ ] Unit tests (format/dates/schemas) and Playwright smoke tests for auth + ledger
- [ ] Confirm what the backend does to the session after password change / deactivation and adapt UX

## Stage 6 — AI Copilot (backend integration blocked: no API in spec)
- [x] Isolated visual demo with clearly labeled local dummy data; does not call or mock backend endpoints.
- [ ] Replace the demo with API-backed chat/insights only after the OpenAPI contract ships; add types + `api/endpoints/copilot.ts` then.

## Known gaps
- Email verification / password reset flows: no endpoints.
- Native date input styling varies by browser.
