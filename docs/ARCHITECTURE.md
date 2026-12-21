# Architecture

## Stack & why
| Concern | Choice | Notes |
|---|---|---|
| Build | Vite 5 + React 18 + TS strict | Dev proxy `/api` → backend (same-origin cookies). |
| UI | Tailwind 3 + Radix primitives (shadcn-style files in `components/ui`) | One component system, theme tokens in `index.css`. |
| Markdown | react-markdown + remark-gfm | Safely render Copilot chat messages with GitHub-Flavored Markdown. |
| Server state | TanStack Query v5 | Keys in `api/queryKeys.ts`; mutations invalidate families. |
| Routing | React Router v6 (data router) | Guards: `ProtectedRoute`, `PublicOnlyRoute`, `AdminRoute`. Pages lazy-loaded. |
| Forms | react-hook-form + zod | Schemas mirror OpenAPI constraints. |
| Charts | Recharts | Wrapped by `ChartCard`; theme in `chartTheme.ts`. |
| Toasts | sonner | `notifySuccess` / `notifyError`. |

## Folder map
```
src/
  api/            client.ts (axios, CSRF, refresh), errors.ts, types.ts, queryKeys.ts, endpoints/*
  lib/            env, logger, format (INR), dates (LocalDate), notify (toasts + form errors), utils
  components/
    ui/           Radix/Tailwind primitives (button, input, dialog, select, table, …)
    shared/       DataTable, Modal, Drawer, ConfirmDialog, FormField, CurrencyInput, DatePicker,
                  MonthPicker, StatusBadge, StatCard, PageHeader, ErrorBoundary, ErrorState, EmptyState …
    layout/       AppLayout, Sidebar, Topbar, navigation
    charts/       CategoryDonut, MerchantsChart, IncomeExpenseChart, BudgetUtilizationChart, ChartCard
  features/       auth, profile, admin, categories, transactions, recurring, budgets, dashboard, notifications, snapshots,
                  aiCopilot (conversation chat, history, HITL transaction confirmation)
  app/            providers, router, guards, theme
  pages/          NotFound, Forbidden, RouteError
```

## Auth & request pipeline
1. `AuthProvider` runs `GET /users/me` (silent: 401 → `null`, no "expired" toast) and `GET /auth/csrf`.
2. Request interceptor: for non-GET calls ensures the `XSRF-TOKEN` cookie exists and sets `X-XSRF-TOKEN`.
3. Response interceptor:
   - **401** (not an auth endpoint) → one single-flight `POST /auth/refresh`, replay the request. Refresh failure → `onAuthExpired` → session cleared, toast, guards redirect to `/login`.
   - **403 on a mutation** → re-fetch CSRF once; replay only if the token changed.
   - everything else → `ApiError` (network/timeout flagged `isNetwork`; 5xx messages are generic).
4. `request`/`requestData` unwrap `ApiResponse<T>`; `success:false` becomes an `ApiError` with `fieldErrors`.

**Cookie requirement:** JS must read `XSRF-TOKEN`, so the browser must see the API as same-origin/same-site. Dev: Vite proxy. Prod: serve behind one origin / reverse proxy (or same-site subdomain with `Domain` cookie + CORS credentials).

## Error handling
- Forms → `handleFormError` maps `error.fieldErrors` onto fields (aliases supported), otherwise toast.
- Queries → inline `ErrorState` (offline / forbidden / not-found / generic + retry).
- Rendering errors → `ErrorBoundary` (per route, reset on navigation) + router `RouteError`.
- Logging → `createLogger(scope)`; dev prints structured objects, prod prints single-line JSON at `warn+`; keys matching password/token/cookie/csrf/… are redacted.

## Data rules
- Money: `Intl.NumberFormat('en-IN', INR, 2 decimals)`. Inputs emit `number`; `amountSchema` enforces ≥ 0.01 and ≤ 2 dp.
- Dates: ISO strings end to end; local-date parsing by parts (no UTC shift).
- Ledger filters/sort/page are URL search params (`useTransactionFilters`). Sortable props: `transactionDate`, `amount`, `merchant` (assumed JPA properties — adjust `SORTABLE` if the backend differs). Admin list sorts: `id`, `fullName`, `createdAt`.

## Decisions & assumptions
- Spec marks every response field optional; DTOs here are non-optional where the backend always sends them, `| null` where meaningful (budget `categoryId` null = overall).
- `percentageUsed` is treated as a percentage (e.g. `85.5`), not a ratio.
- Dashboard trend calls `analytics/summary` once per month (6) — no dedicated trend endpoint exists.
- Notification unread counts refresh every 60 seconds and on window focus; read actions optimistically update cached notification lists.
- Snapshot list ordering is enforced by year/month in the frontend; opening a snapshot fetches its detail endpoint.
- Income-by-category uses `expenses/summary/by-category?type=INCOME`; ledger period totals use `expenses/summary/total`.
- Signup does not auto-login; user is sent to `/login`.
- `/api/v1/test` (health) is not used by the UI.
- AI Copilot conversation and action helpers live in `api/endpoints/copilot.ts` and use the shared credentialed Axios client. The streaming ask helper uses credentialed `fetch` through the shared CSRF/session-refresh path so it can read the SSE response body. The raw `GET /api/copilot/usage` response uses `requestData` with envelope unwrapping disabled because it does not use the standard `ApiResponse` envelope.
- The Copilot header opens a desktop usage side panel, using the available space beside the chat; compact dialogs expose the same 7-, 30-, and 90-day per-user token summary on mobile and in the floating window.
- `GET /api/v1/copilot/conversations` populates the responsive chat-history sidebar; `DELETE /api/v1/copilot/conversations/{conversationId}` uses the shared destructive confirmation dialog and resets the active chat when needed.
- `POST /api/v1/copilot/ask/stream` sends `{ conversationId, question }` with `Accept: text/event-stream`. A buffered `ReadableStream` parser dispatches `meta`, `token`, `status`, `action`, `done`, and `error` events; the frontend starts with a `null` ID and stores only the ID returned by the backend.
- Copilot messages render Markdown with `react-markdown` and `remark-gfm`.
- Assistant history can include typed execution steps; live route metadata and status events are retained on the in-flight message and shown in a collapsed-by-default timeline.
- The Copilot history sidebar starts collapsed on desktop and is exposed by an `aria-expanded` toggle; mobile history remains in the accessible drawer. Chat status announcements avoid reading each streamed token, and auto-scroll honors reduced-motion preferences.
- The Copilot page uses the full available canvas below the app bar, without the generic content max-width and with minimal outer gutters. It has a single scrolling message region and a composer anchored to the panel bottom. Chat history and New Chat actions live in the chat header rather than a separate page header.
- The global desktop navigation starts in a compact icon-rail state and can be expanded with an accessible toggle; mobile navigation remains a full-width drawer.
- A non-modal floating Copilot chat window is available on authenticated pages outside `/ai-copilot`; the full page and window share conversation, stream, and pending-action state through `CopilotSessionProvider`.
- `GET /api/v1/copilot/conversations/{conversationId}/messages` restores the saved conversation. The active ID is persisted in local storage to support reload recovery.
- Assistant replies stream incrementally, render the returned intent(s) and optional `pendingAction`, and can be stopped with an `AbortController`. The `PendingActionCard` calls the confirm/cancel endpoints; a confirmed transaction invalidates expense, budget, and analytics query families.
- Copilot errors use the shared `ApiError` handling; Spring Problem Details `detail` is surfaced for applicable non-5xx errors, while 5xx responses remain generic.
