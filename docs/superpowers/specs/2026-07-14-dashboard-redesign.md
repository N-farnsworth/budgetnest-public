# Dashboard Redesign Spec

Redesign the profile page from a cluttered long-scroll into a compartmentalized bento dashboard with animated rings and a collapsible icon rail.

## Goals

- Replace the long-scroll profile page with a glanceable financial health snapshot
- Remove the sidebar, replace with a minimal icon rail
- Move forms into modals and management into dedicated pages
- Add Motion.dev + anime.js animations for polish and personality

## Layout: Compact Bento Grid

### Row 1

| Tile | Span | Content |
|------|------|---------|
| Hero | ~50% width | "July 2026" label, "$X left to spend" (large), sub-stats (income, planned, rollover). Right side: dual concentric SVG ring — outer = budget used %, inner = month elapsed %. |
| Accounts | ~25% width | List of connected accounts with balances and last-sync time. Color-code negative (credit card debt) in red. |
| Quick Stats | ~25% width | Net worth total, count of over-budget categories. |

### Row 2

| Tile | Span | Content |
|------|------|---------|
| Top Categories | 50% width | Category progress bars (name, spent/planned, horizontal bar). Over-budget categories flagged red. Show top 4-5 by spend. |
| Recent Transactions | 50% width | Last 4-5 transactions with icon, payee, category, amount. "View all" link to transactions page. |

### Row 3 (optional, if data exists)

| Tile | Span | Content |
|------|------|---------|
| Savings Goal | Small tile | Ring chart showing progress toward a user-defined savings target. Only renders if user has set a goal. |

### Responsive behavior

- Desktop (>1024px): full grid as described
- Tablet (768-1024px): 2-column grid, hero spans full width
- Mobile (<768px): single column stack, icon rail collapses to hamburger menu (bottom tab bar is a future follow-up)

## Navigation: Collapsible Icon Rail

Replaces the current 264px `Sidebar.tsx`.

### Collapsed state (default): 44px wide

- Nest logo icon (top)
- Nav icons: Home (budget), Transactions, Uncategorized (with badge dot when count > 0), Reports, Payees
- Spacer
- Settings, Logout (bottom)

### Expanded state (on hover): 160px wide

- Icons + text labels appear
- Animated with Motion.dev (200ms ease-out slide)
- Click outside or move mouse away to collapse

### Mobile (<768px)

- Icon rail hidden
- Bottom tab bar appears (floating pill, 5 items)
- Hides on scroll down, reappears on scroll up

## Month Navigator: Sticky Pill

- Positioned above the bento grid, below any top padding
- Format: `< July 2026 >` with left/right arrow buttons
- `position: sticky; top: 0` with a subtle backdrop-blur
- Switching months triggers:
  - Number values tween to new values (anime.js)
  - Ring charts animate from current to new percentage (anime.js SVG stroke)
  - Transaction list cross-fades (Motion.dev AnimatePresence)

## Forms: Modal Dialogs

These currently live inline on the profile page. They become modals triggered by action buttons.

### Add Transaction Modal
- Trigger: "+" FAB or button in recent transactions tile header
- Fields: date, payee, amount, category (dropdown), notes
- On submit: closes modal, transaction appears in list with slide-in animation

### Add Category Modal
- Trigger: from category management page or "+" in categories tile
- Fields: name, group (dropdown + "new group" option)

### Add Recurring Modal
- Trigger: from recurring management page
- Fields: payee, amount, day of month, category

### Modal behavior
- Slide up from bottom (Motion.dev)
- Backdrop blur/dim on dashboard
- Close on Escape or backdrop click
- Form state resets on close

## Management Pages (dedicated routes)

These move off the dashboard onto their own pages, accessible via the icon rail:

- `/profiles/[id]/categories` — full category list with rename, delete, reorder
- `/profiles/[id]/recurring` — recurring transactions list with edit, delete, toggle active
- `/profiles/[id]/settings` — profile rename, delete, Plaid connection management (connect/disconnect banks, sync controls)

Each page uses the same icon rail + sticky month pill layout. Content area fills the remaining space.

## Animation Stack

### Motion.dev (layout, transitions, gestures)

- Bento tiles: staggered fade-in on page load (`staggerChildren: 0.05`)
- Modal: slide up from bottom + backdrop fade
- Icon rail: width transition on hover (44px to 160px)
- Transaction list items: `AnimatePresence` for mount/unmount
- Page transitions: cross-fade between routes
- Month change: `layout` prop on tiles for smooth reflow

### anime.js (SVG, number tweens)

- Dual ring chart: `stroke-dashoffset` tween from 0 to computed value on mount
- Ring chart on month change: tween from old offset to new offset
- Number counters: `$2,847` animates from previous value to new on month change
- Progress bars: width tween from 0 to percentage on scroll-into-view (IntersectionObserver trigger)
- Savings goal ring: same stroke-dashoffset pattern

### Animation principles

- Nothing animates longer than 400ms
- Stagger delays: 50ms between tiles
- Easing: `easeOutCubic` for most, spring for modal
- Respect `prefers-reduced-motion`: disable all animations, show final state immediately

## Dependencies to Add

```json
{
  "motion": "^12.x",
  "animejs": "^4.x"
}
```

## Files Affected

### Delete
- `src/app/(dashboard)/_components/Sidebar.tsx` — replaced by icon rail

### New files
- `src/app/(dashboard)/_components/IconRail.tsx`
- `src/app/(dashboard)/_components/MonthPill.tsx`
- `src/app/(dashboard)/_components/BentoGrid.tsx`
- `src/app/(dashboard)/_components/HeroTile.tsx`
- `src/app/(dashboard)/_components/DualRing.tsx`
- `src/app/(dashboard)/_components/AccountsTile.tsx`
- `src/app/(dashboard)/_components/QuickStatsTile.tsx`
- `src/app/(dashboard)/_components/CategoriesTile.tsx`
- `src/app/(dashboard)/_components/RecentTransactionsTile.tsx`
- `src/app/(dashboard)/_components/SavingsGoalTile.tsx`
- `src/app/(dashboard)/_components/AddTransactionModal.tsx`
- `src/app/(dashboard)/_components/AddCategoryModal.tsx`
- `src/app/(dashboard)/_components/AddRecurringModal.tsx`
- `src/app/(dashboard)/profiles/[profileId]/categories/page.tsx`
- `src/app/(dashboard)/profiles/[profileId]/recurring/page.tsx`
- `src/app/(dashboard)/profiles/[profileId]/settings/page.tsx`
- `src/lib/use-anime.ts` — hook wrapping anime.js for React lifecycle
- `src/lib/use-ring-animation.ts` — reusable ring animation hook

### Modify
- `src/app/(dashboard)/layout.tsx` — swap Sidebar for IconRail, add MonthPill
- `src/app/(dashboard)/profiles/[profileId]/page.tsx` — replace entire JSX with BentoGrid composition, slim down data fetching to dashboard-only queries

## Data Fetching Changes

The current page.tsx does one massive Prisma query fetching everything. The new dashboard only needs:

- Budget summary (income, planned, spent, rollover)
- Account balances (from Plaid)
- Top 5 categories by spend with their budget lines
- Last 5 transactions
- Uncategorized count (for badge)
- Savings goal progress (if exists — future feature)

Category management, recurring list, and full transaction history move to their respective pages.

## Out of Scope

- Savings goal feature (ring tile renders only if data exists; the goal-setting UI is a future feature)
- Dark mode (current theme is light only)
- Plaid production switch
- Mobile bottom tab bar (implement in a follow-up; icon rail hamburger on mobile is acceptable for now)
