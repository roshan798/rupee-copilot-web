# RupeeCopilot Web — Product Requirements

## Why
Indian users track money across UPI, cards, cash and net banking but lack a calm place to see where it goes. RupeeCopilot Web is the browser client for the RupeeCopilot API: log transactions, set monthly budgets, see analytics, and (Stage 6) ask an AI copilot about their finances.

## Who
- **User** — individual tracking personal finances in ₹.
- **Admin** — manages accounts (view, change status, hard-delete).

## Principles
- ₹ everywhere, Indian digit grouping, exactly two decimals.
- Fast to log: a transaction is one dialog.
- Honest states: loading, empty and error are designed, not afterthoughts.
- Accessible, responsive (desktop-first, works on mobile), light + dark.

## Scope (backend Stages 0–5 — implemented)
| Area | Requirements |
|---|---|
| Auth & session | Sign up, sign in, sign out; cookie JWT; CSRF bootstrap; silent refresh on 401; redirect to sign-in when unrecoverable. |
| Profile & security | View/edit profile; change password; deactivate own account. |
| Admin | Role-gated user list (server-paged/sorted), detail, change status, hard-delete. |
| Categories | System defaults + custom; filter by EXPENSE/INCOME; create, rename/retype, delete custom. |
| Ledger | Server-paged, sortable table; month/year/category filters; create, view, edit, delete; ownership/not-found feedback. |
| Budgets | Overall + per-category monthly limits; status SAFE / WARNING (>80%) / EXCEEDED (>100%). |
| Analytics | Totals, net cash flow, month-over-month change (amount and %), category breakdown, top merchants, income vs expenses trend, budget utilization. |
| Notifications | View all or unread notifications, track unread count, and mark one or all as read. |
| Monthly snapshots | Browse automatically generated monthly income, spending, savings rate, and top category/merchant summaries. |

## Out of scope / upcoming
- **Stage 6 — AI Copilot**: the protected frontend chat calls `POST /api/v1/copilot/ask` with cookie credentials. Answers use the authenticated tenant context and live backend finance tools.
- Email verification / password reset (no endpoints).
- Offline mode, CSV import/export, multi-currency conversion.

## Success criteria
- Every endpoint in the spec is reachable from a polished UI flow.
- Strict TS, zero `any`; lint + typecheck + build pass.
- All money/date formatting follows the locale rules above.
