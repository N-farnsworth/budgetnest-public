# Dashboard Redesign — Implementation Plan

## Critical Path
`1a → 1b → 2a → 2b → 2g → 2h → 4a → 4b`

## Phase 1: Foundation (all low complexity, mostly parallelizable)

| ID | Task | Files | Depends On |
|----|------|-------|-----------|
| 1a | Install motion (v12.x) + animejs (v4.x) | package.json | — |
| 1b | Create `use-reduced-motion.ts` hook | src/lib/use-reduced-motion.ts | — |
| 1c | Create `motion-variants.ts` (shared variants) | src/lib/motion-variants.ts | — |
| 1d | Create MotionProvider wrapper | src/app/_providers/MotionProvider.tsx, src/app/layout.tsx | 1a |
| 1e | Create TileCard shared component | src/app/(dashboard)/_components/TileCard.tsx | — |
| 1f | Create MonthPill component | src/app/(dashboard)/_components/MonthPill.tsx | — |

## Phase 2: Core Components (medium complexity)

| ID | Task | Files | Depends On |
|----|------|-------|-----------|
| 2a | Create `use-anime.ts` lifecycle hook | src/lib/use-anime.ts | 1a, 1b |
| 2b | Create `use-ring-animation.ts` | src/lib/use-ring-animation.ts | 2a |
| 2c | Create `use-number-tween.ts` | src/lib/use-number-tween.ts | 2a |
| 2d | Create `use-progress-bar.ts` | src/lib/use-progress-bar.ts | 2a |
| 2e | Create IconRail (collapsed) | src/app/(dashboard)/_components/IconRail.tsx | 1a |
| 2f | Add hover-expand animation to IconRail | (same file) | 2e |
| 2g | Add mobile hamburger fallback | (same file) | 2f |
| 2h | Create DualRing SVG component | src/app/(dashboard)/_components/DualRing.tsx | 2b |
| 2i | Create BentoGrid container | src/app/(dashboard)/_components/BentoGrid.tsx | 1a, 1c |
| 2j | Create HeroTile | src/app/(dashboard)/_components/HeroTile.tsx | 2h, 1e |
| 2k | Create AccountsTile | src/app/(dashboard)/_components/AccountsTile.tsx | 1e |
| 2l | Create QuickStatsTile | src/app/(dashboard)/_components/QuickStatsTile.tsx | 2c, 1e |
| 2m | Create CategoriesTile | src/app/(dashboard)/_components/CategoriesTile.tsx | 2d, 1e |
| 2n | Create RecentTransactionsTile | src/app/(dashboard)/_components/RecentTransactionsTile.tsx | 1a, 1e |

## Phase 3: Interactions (modals + routing)

| ID | Task | Files | Depends On |
|----|------|-------|-----------|
| 3a | Create ModalShell component | src/app/(dashboard)/_components/ModalShell.tsx | 1a, 1c |
| 3b | Create AddTransactionModal | src/app/(dashboard)/_components/AddTransactionModal.tsx | 3a |
| 3c | Create AddCategoryModal | src/app/(dashboard)/_components/AddCategoryModal.tsx | 3a |
| 3d | Create AddRecurringModal | src/app/(dashboard)/_components/AddRecurringModal.tsx | 3a |
| 3e | Create categories management page | src/app/(dashboard)/profiles/[profileId]/categories/page.tsx | 3c |
| 3f | Create recurring management page | src/app/(dashboard)/profiles/[profileId]/recurring/page.tsx | 3d |
| 3g | Create settings page | src/app/(dashboard)/profiles/[profileId]/settings/page.tsx | — |
| 3h | Update server actions for modal flow | actions.ts (both) | 3e, 3f, 3g |

## Phase 4: Integration & Polish

| ID | Task | Files | Depends On |
|----|------|-------|-----------|
| 4a | Rewrite layout.tsx with IconRail | layout.tsx, AnimatedPage.tsx | 2g, 1d |
| 4b | Compose BentoGrid in page.tsx | profiles/[profileId]/page.tsx | 4a, all tiles, modals, 1f |
| 4c | Wire modal triggers into tiles | RecentTransactionsTile, DashboardClient.tsx | 4b |
| 4d | Responsive breakpoint verification | layout, IconRail, BentoGrid | 4b |
| 4e | Reduced-motion in IconRail | IconRail.tsx | 4a |
| 4f | Wire bento stagger animation | BentoGrid.tsx | 4a |
| 4g | Delete old Sidebar.tsx | Sidebar.tsx | 4b |
| 4h | E2E smoke test + fixes | various | 4c-4g |

## Estimate
5-7 working days solo, 3-4 with parallelization across the animation hooks and tile tracks.
