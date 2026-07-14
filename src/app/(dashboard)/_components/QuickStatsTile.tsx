"use client"

import { useNumberTween } from "@/lib/use-number-tween"

type QuickStatsTileProps = {
  netWorthCents: number
  overBudgetCount: number
}

function formatCents(n: number): string {
  return (n / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  })
}

export function QuickStatsTile({ netWorthCents, overBudgetCount }: QuickStatsTileProps) {
  const displayNetWorth = useNumberTween(netWorthCents, 300, formatCents)

  return (
    <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-5 flex flex-col justify-center gap-4 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
      <div>
        <p className="text-xs uppercase tracking-wide text-stone-500">Net Worth</p>
        <p className="text-2xl font-heading text-[#8a956b] mt-1">{displayNetWorth}</p>
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-stone-500">Over Budget</p>
        <p className={`text-2xl font-heading mt-1 ${overBudgetCount > 0 ? "text-[#8a6060]" : "text-[#8a956b]"}`}>
          {overBudgetCount}
        </p>
      </div>
    </div>
  )
}
