# BudgetNest

Self-hosted household budgeting app. Next.js 16 + TypeScript + Tailwind + Prisma + SQLite, App Router, React 19.

## Build & Run

```bash
# Project uses Node 20 via .mise.toml
cd ~/projects/budgetnest
npm run dev    # dev server on localhost:3000
npm run build  # production build (run before committing)
npx prisma migrate dev --name <name>  # create migration
npx prisma generate                    # regenerate client after schema changes
```

## Architecture

- **Server actions**: `(boundArg1, boundArg2, _prevState: ActionResult, formData: FormData) => Promise<ActionResult>`
- **Client components**: `useActionState(action, initialState)` for forms
- **Inline editing**: `useState(editing)` toggle + `useActionState` per row
- **Profile isolation**: every mutation verifies resource belongs to profileId
- **Month navigation**: search params `?year=&month=` drive the viewed month
- **Hidden `_year`/`_month` fields** in forms preserve month across redirects
- **`src/lib/action-result.ts`** exports `type ActionResult = { success: boolean; error?: string }`
- **`src/domain/budget/calculations.ts`** owns budget math
- **`src/domain/recurring/generate.ts`** generates recurring transactions (idempotent)
- **`src/lib/money.ts`**, **`src/lib/dates.ts`**, **`src/lib/form-parsing.ts`** are utilities
- **`src/lib/plaid.ts`** — Plaid SDK singleton client
- **`src/lib/prisma.ts`** — Prisma client singleton

## Schema (key relations)

```
Household → Profile → Category → BudgetLine
                    → Transaction (categoryId nullable, onDelete: SetNull)
                    → BudgetMonth → BudgetLine (onDelete: Cascade)
                    → PlaidItem (access tokens + sync cursor)
                    → CategoryRule (payee → category auto-mapping)
                    → RecurringTransaction → Transaction (via recurringTransactionId)
```

Money: integer cents. Negative = outflow, positive = inflow.

Transaction.source: "manual" | "plaid" | "recurring"

## Plaid Integration

- **Env vars**: `PLAID_CLIENT_ID`, `PLAID_SECRET`, `PLAID_ENV` (currently "sandbox")
- **API routes** under `src/app/api/plaid/[profileId]/`:
  - `link-token/route.ts` — creates Plaid Link token
  - `exchange-token/route.ts` — exchanges public token, stores PlaidItem
  - `sync/route.ts` — cursor-based /transactions/sync, applies CategoryRules
  - `disconnect/route.ts` — revokes access token, deletes PlaidItem
- **Frontend**: `PlaidLinkButton.tsx`, `SyncButton.tsx`, `ConnectedBanks.tsx`
- Sandbox creds: user_good / pass_good

## Auto-categorization

CategoryRule stores `{ profileId, payee, categoryId }`. When a Plaid transaction is manually categorized via editTransaction, a rule is upserted. During sync, rules are applied to new transactions by exact payee match.

## Recurring Transactions

RecurringTransaction is a template with payee, amountCents, dayOfMonth, categoryId. `generateRecurringTransactions()` runs on page load per viewed month — creates transactions linked via `recurringTransactionId` (idempotent). Day clamps to month length.

## UI Patterns

- Dark theme: slate-950 bg, slate-900 cards, emerald accents, rose for destructive
- Delete confirmation on all destructive actions
- Collapsible group sections in month plan
- Category form has dropdown for existing groups + "New group" option
- Pending transactions show italic payee + amber "Pending" badge
- Connected banks show as green pills with × disconnect

## Conventions

- `npm run build` before committing
- Push to GitHub after stable commits
- Small, focused commits with `feat:`/`fix:` prefix
- Quote paths with brackets: `'src/app/profiles/[profileId]'`
## Auth

- **iron-session** encrypts session data into an httpOnly cookie (no DB session table)
- **bcryptjs** hashes the household password (stored on `Household.passwordHash`)
- Middleware (`src/middleware.ts`) blocks all routes unless the session cookie is valid
- No session → redirect to `/login`; no household/password → redirect to `/setup`
- Session TTL: 24 hours of inactivity
- `SESSION_SECRET` env var (32+ byte hex) required
- `src/lib/session.ts` — session config + `getSession()` helper
- `src/app/(auth)/actions.ts` — setupPassword, login, logout server actions
