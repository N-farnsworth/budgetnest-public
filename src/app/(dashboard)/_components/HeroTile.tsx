import { DualRing } from "./DualRing"

type HeroTileProps = {
  monthLabel: string
  incomeCents: number
  plannedCents: number
  spentCents: number
  rolloverCents: number
  budgetUsedPercent: number
  monthElapsedPercent: number
  dailyAverageCents: number
  projectedSpentCents: number
  daysRemaining: number
}

function formatDollars(cents: number): string {
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  })
}

export function HeroTile({
  monthLabel,
  incomeCents,
  plannedCents,
  spentCents,
  rolloverCents,
  budgetUsedPercent,
  monthElapsedPercent,
  dailyAverageCents,
  projectedSpentCents,
  daysRemaining,
}: HeroTileProps) {
  const leftToSpend = incomeCents + rolloverCents - spentCents

  return (
    <div className="bg-gradient-to-br from-[#6b7a4b] to-[#8a956b] rounded-2xl p-6 text-white flex items-center justify-between transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
      <div>
        <p className="text-xs uppercase tracking-wide opacity-70">{monthLabel}</p>
        <p className="text-4xl font-heading mt-1">{formatDollars(leftToSpend)}</p>
        <p className="text-sm opacity-80 mt-1">left to spend</p>
        <p className="text-xs opacity-60 mt-3">
          Income: {formatDollars(incomeCents)} · Planned: {formatDollars(plannedCents)}
          {rolloverCents > 0 ? ` · Rollover: +${formatDollars(rolloverCents)}` : ""}
        </p>
        <p className={`text-xs mt-2 ${
          projectedSpentCents > plannedCents && plannedCents > 0
            ? "text-amber-200/80"
            : projectedSpentCents > incomeCents
              ? "text-amber-200/80"
              : "text-green-200/80"
        }`}>
          {projectedSpentCents > plannedCents && plannedCents > 0
            ? `At this pace, you'll exceed budget by ${formatDollars(projectedSpentCents - plannedCents)}`
            : projectedSpentCents > incomeCents
              ? `At this pace, you'll spend ${formatDollars(projectedSpentCents)} this month`
              : `On track — ~${formatDollars(dailyAverageCents)}/day, ${daysRemaining} days left`}
        </p>
      </div>
      <DualRing
        outerPercent={budgetUsedPercent}
        innerPercent={monthElapsedPercent}
        outerLabel={plannedCents > 0 ? "of budget spent" : "of income spent"}
        innerLabel="of month elapsed"
        size={120}
      />
    </div>
  )
}
