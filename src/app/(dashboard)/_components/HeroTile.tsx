import { DualRing } from "./DualRing"

type HeroTileProps = {
  monthLabel: string
  incomeCents: number
  plannedCents: number
  spentCents: number
  rolloverCents: number
  budgetUsedPercent: number
  monthElapsedPercent: number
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
}: HeroTileProps) {
  const leftToSpend = incomeCents + rolloverCents - spentCents

  return (
    <div className="bg-gradient-to-br from-[#6b7a4b] to-[#8a956b] rounded-2xl p-6 text-white flex items-center justify-between">
      <div>
        <p className="text-xs uppercase tracking-wide opacity-70">{monthLabel}</p>
        <p className="text-3xl font-bold mt-1">{formatDollars(leftToSpend)}</p>
        <p className="text-sm opacity-80 mt-1">left to spend</p>
        <p className="text-xs opacity-60 mt-3">
          Income: {formatDollars(incomeCents)} · Planned: {formatDollars(plannedCents)}
          {rolloverCents > 0 ? ` · Rollover: +${formatDollars(rolloverCents)}` : ""}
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
