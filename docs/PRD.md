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

## Scope (backend Stages 0–6 — implemented)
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
| AI Copilot | Multi-agent, memory-aware finance chat; restore conversation history; prepare transaction drafts and require explicit user confirmation before saving. |

## AI Copilot API flow
- The protected frontend lists past chats with `GET /api/v1/copilot/conversations`, ordered by most recently updated, and deletes selected chats with `DELETE /api/v1/copilot/conversations/{conversationId}`.
- The protected frontend calls `POST /api/v1/copilot/ask/stream` with `{ conversationId, question }`, cookie credentials, and `Accept: text/event-stream`. The backend creates a conversation when `conversationId` is `null` and streams metadata, answer tokens, optional status updates and transaction drafts, then a completion event.
- A saved conversation is restored with `GET /api/v1/copilot/conversations/{conversationId}/messages`. The ID is backend-generated; the frontend may persist it locally for reload recovery.
- The frontend parses SSE frames from a credentialed `fetch` stream (not `EventSource`), supports stopping an in-flight response, and preserves partial replies when a stream reports an error.
- Assistant replies support formatted Markdown in the conversation.
- Assistant messages expose live and persisted execution steps in a collapsible timeline when step data is available.
- Conversation history is collapsed by default on desktop and available through an accessible toggle; on mobile it opens in a drawer.
- The message list scrolls independently while the composer stays visible at the bottom of the chat panel across viewport sizes.
- The global desktop navigation can be expanded from its compact, default-collapsed icon rail.
- A floating Copilot chat window is available throughout the authenticated app except on the Copilot page. It shares the active conversation, response stream, and transaction-draft state with the full-page experience.
- The Copilot UI can display authenticated per-user LLM token totals and agent/model breakdowns for 7, 30, or 90 days.
- A pending transaction is displayed for review and is not saved until the user calls `POST /api/v1/copilot/actions/{actionId}/confirm`. Users can discard it with `POST /api/v1/copilot/actions/{actionId}/cancel`.
- Confirmation handles expired, already-processed, and unavailable drafts without removing chat history. A successful confirmation refreshes ledger, budget, and analytics data.

## Out of scope / upcoming
- Email verification / password reset (no endpoints).
- Offline mode, CSV import/export, multi-currency conversion.

## Success criteria
- Every endpoint in the spec is reachable from a polished UI flow.
- Strict TS, zero `any`; lint + typecheck + build pass.
- All money/date formatting follows the locale rules above.
