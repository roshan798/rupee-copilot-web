# RupeeCopilot Web — Copilot instructions (mirror of CLAUDE.md)

Frontend for **RupeeCopilot**, an Indian personal-finance tracker & AI copilot. Talks to a Spring Boot REST API.
Read `docs/PRD.md` (what/why), `docs/ARCHITECTURE.md` (how) and `docs/TASKS.md` (state) before non-trivial work.

## Stack (do not swap without updating ARCHITECTURE.md)
React 18 · TypeScript (strict) · Vite · Tailwind 3 · Radix primitives (shadcn-style in `src/components/ui`) ·
TanStack Query v5 · React Router v6 · react-hook-form + zod · Recharts · axios · sonner.

## Hard rules
1. **The OpenAPI spec is the single source of truth.** Never invent endpoints, fields, enums or params. If the spec lacks it, put a note in `docs/TASKS.md` instead of mocking. Stage 6 (AI Copilot) has NO endpoints yet.
2. **No `any`** (ESLint enforces). No `@ts-ignore`. Types live in `src/api/types.ts` and mirror the spec 1:1.
3. **All HTTP goes through `src/api/client.ts`** (`request` / `requestData`). Components never call axios directly. Endpoint functions live in `src/api/endpoints/*`.
4. Server state = TanStack Query only. Keys come from `src/api/queryKeys.ts`. Every mutation invalidates what it affects (ledger → expenses + budgets + analytics; categories → categories + expenses + budgets + analytics).
5. Errors are `ApiError` (see `src/api/errors.ts`). Forms use `handleFormError` (maps `fieldErrors`); non-form failures use `notifyError`. Never show raw 5xx text.
6. **Money**: always `formatINR` (₹, en-IN, exactly 2 decimals). Inputs use `CurrencyInput` + `amountSchema`. **Dates**: ISO `yyyy-MM-dd` strings; use `src/lib/dates.ts` helpers — never `new Date('yyyy-MM-dd')`.
7. **Logging**: use `createLogger(scope)` from `src/lib/logger.ts`. No `console.*` (ESLint). Never log tokens, passwords, cookies, CSRF values, or request bodies with credentials.
8. Reuse shared components (`DataTable`, `Modal`, `Drawer`, `ConfirmDialog`, `StatusBadge`, `StatCard`, `PageHeader`, `FormField`, `ChartCard`, `ErrorState`, `EmptyState`). Don't duplicate them in features.
9. Auth is cookie-based JWT + CSRF (`X-XSRF-TOKEN` from the `XSRF-TOKEN` cookie). Don't store tokens in JS/localStorage.
10. Accessibility: labelled inputs, `aria-invalid`, keyboard-reachable actions, visible focus. Dark + light themes must both work (use theme tokens, never hard-coded greys).

## Layout
`src/api` (client, types, endpoints) · `src/lib` (env, logger, format, dates, notify) · `src/components/{ui,shared,layout,charts}` ·
`src/features/<domain>` (hooks, schemas, pages) · `src/app` (providers, router, guards, theme) · `src/pages` (generic pages).

## Workflow
- Before finishing: `npm run lint && npm run typecheck && npm run build` must pass.
- Update `docs/TASKS.md` when a milestone completes; update `docs/ARCHITECTURE.md` when structure/decisions change; `docs/PRD.md` only for product changes.
- Commit messages: `feat:` / `fix:` / `docs:` / `refactor:` + short imperative summary.
- Keep rule files in sync: `CLAUDE.md`, `.github/copilot-instructions.md`, `.cursor/rules/*.mdc`.
