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

## Auth

- **iron-session** encrypts session data into an httpOnly cookie (no DB session table)
- **bcryptjs** hashes the household password (stored on `Household.passwordHash`)
- Middleware (`src/middleware.ts`) blocks all routes unless the session cookie is valid
- No session → redirect to `/login`; no household/password → redirect to `/setup`
- Session TTL: 24 hours of inactivity
- `SESSION_SECRET` env var (32+ byte hex) required
- `src/lib/session.ts` — session config + `getSession()` helper
- `src/app/(auth)/actions.ts` — setupPassword, login, logout server actions

## Conventions

- `npm run build` before committing
- Push to GitHub after stable commits
- Small, focused commits with `feat:`/`fix:` prefix
- Quote paths with brackets: `'src/app/profiles/[profileId]'`

---

## Security Hardening Plan

Goal: make BudgetNest safe for 24/7 self-hosted operation with real bank accounts connected via Plaid. Ordered by priority — complete Phase 1 before connecting real banks.

### Phase 1: Before Real Banks (critical)

#### 1A. Encrypt Plaid access tokens at rest
- Create `src/lib/crypto.ts` — AES-256-GCM encrypt/decrypt helpers using Node `crypto`
- New env var: `PLAID_TOKEN_ENCRYPTION_KEY` (32-byte hex, generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- Encrypt token in `exchange-token/route.ts` before storing in DB
- Decrypt in `sync/route.ts` and `disconnect/route.ts` before using
- Write a one-time migration script (`scripts/encrypt-existing-tokens.ts`) for any existing PlaidItems
- The `PlaidItem.accessToken` column stays as `String` — it just holds ciphertext now

#### 1B. Add session verification to API routes (defense in depth)
- Create `src/lib/require-session.ts` — helper that calls `getSession()`, returns 401 if no `householdId`
- Call it at the top of all 4 Plaid API route handlers
- Also verify profile ownership: confirm `profile.householdId === session.householdId`
- This protects against middleware bypass bugs and IDOR

#### 1C. Rate limit login attempts
- Create `src/lib/rate-limit.ts` — in-memory sliding window (Map<ip, {count, resetAt}>)
- 5 failed attempts per IP → block for 15 minutes
- Apply in `src/app/(auth)/actions.ts` login action (read IP from headers)
- Return generic error "Too many attempts, try again later" when blocked
- Note: in-memory state resets on server restart — acceptable for single-user app

#### 1D. File permissions
- `chmod 600 .env prisma/dev.db` (or production db path)
- Document in README that these must be set after clone/deploy
- Add to deployment checklist

#### 1E. Bind to localhost only
- Change `package.json` start script: `"start": "next start -H 127.0.0.1"`
- Only the reverse proxy (Phase 2) should face the network

### Phase 2: Harden for 24/7 (high)

#### 2A. HTTPS via reverse proxy
- Option A (recommended): Tailscale — mesh VPN, automatic HTTPS, zero config, free
- Option B: Caddy reverse proxy with auto Let's Encrypt (if exposing to internet)
- Option C: Caddy with mkcert self-signed cert (LAN-only)
- Once HTTPS is live, set `secure: true` on session cookie in `src/lib/session.ts`
- Create `Caddyfile` in repo root (gitignored or templated)

#### 2B. Security headers in next.config.ts
- Add `headers()` async function returning:
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.plaid.com; frame-src https://cdn.plaid.com; style-src 'self' 'unsafe-inline'; connect-src 'self' https://*.plaid.com`

#### 2C. CSRF protection on API routes
- Add Origin header check to each POST API route:
  `if (request.headers.get('origin') !== new URL(request.url).origin) return 403`
- Server actions already have built-in CSRF via Next.js, so only API routes need this

#### 2D. Session hardening
- Upgrade `sameSite: "lax"` → `"strict"` (no cross-site form submissions needed)
- Add session rotation on login: `session.destroy()` then set new session data
- Consider reducing TTL to 2-4 hours for extra safety (optional)

#### 2E. Containerize with Docker
- Create `Dockerfile`: node:20-slim, non-root user, `next build` + `next start`
- Create `docker-compose.yml`:
  - `restart: unless-stopped`
  - Volume mount for SQLite DB (outside container filesystem)
  - Read-only root filesystem except DB volume
  - `cap_drop: [ALL]`
  - Health check: `curl -f http://localhost:3000/api/health || exit 1`
- Create `src/app/api/health/route.ts` — simple 200 OK (for Docker + monitoring)

#### 2F. Database backups
- Create `scripts/backup.sh`: `sqlite3 budgetnest.db '.backup /backups/budgetnest-$(date +%Y%m%d).db'`
- Keep 7 days rolling, chmod 600 backups
- Run via cron daily (or Docker entrypoint cron)
- Document restore procedure

### Phase 3: Polish (medium/low)

#### 3A. Structured logging
- Add `pino` (lightweight JSON logger)
- Create `src/lib/logger.ts`
- Log: failed login attempts (IP + timestamp), Plaid sync errors, API 401/403s
- In Docker: logs go to stdout → `docker logs budgetnest`

#### 3B. Relocate database
- Move from `prisma/dev.db` to `~/.budgetnest/budgetnest.db` (or Docker volume)
- Update `DATABASE_URL` in production .env
- Separates code from data

#### 3C. Dependency maintenance
- Enable Dependabot on GitHub repo (auto-PRs for vulnerable deps)
- Run `npm audit` before each deploy
- Resolve current 5 moderate vulnerabilities

#### 3D. Password strength (optional)
- Upgrade minimum to 12 chars, or add zxcvbn score check
- Show strength indicator on setup page
- Low priority since rate limiting prevents brute force

### Deployment Checklist (run through when going to production)

```
1. [ ] Generate PLAID_TOKEN_ENCRYPTION_KEY, add to .env
2. [ ] Run token encryption migration script
3. [ ] chmod 600 .env budgetnest.db
4. [ ] npm run build (verify no errors)
5. [ ] Set NODE_ENV=production in .env
6. [ ] Set start script to bind 127.0.0.1
7. [ ] Install Tailscale (or set up Caddy)
8. [ ] Set secure: true on session cookie
9. [ ] Docker build + docker-compose up -d
10. [ ] Set up daily backup cron
11. [ ] Verify: can't reach :3000 from another device directly
12. [ ] Verify: HTTPS works via Tailscale/Caddy
13. [ ] Verify: hitting /api/plaid/x/sync without cookie returns 401
14. [ ] Verify: 6 failed logins triggers rate limit
15. [ ] Switch PLAID_ENV from "sandbox" to "production"
16. [ ] Connect first real bank account
```
