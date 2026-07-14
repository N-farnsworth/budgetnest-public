"use client"

import { useEffect, useState } from "react"
import { useNumberTween } from "@/lib/use-number-tween"

type QuickStatsTileProps = {
  profileId: string
  overBudgetCount: number
}

function formatCents(n: number): string {
  return (n / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  })
}

export function QuickStatsTile({ profileId, overBudgetCount }: QuickStatsTileProps) {
  const [netWorthCents, setNetWorthCents] = useState(0)

  useEffect(() => {
    async function fetchNetWorth() {
      try {
        const res = await fetch(`/api/plaid/${profileId}/balances`)
        if (!res.ok) return
        const accounts = await res.json()
        const total = accounts.reduce((sum: number, acc: any) => {
          const balance = acc.balanceCurrent ?? 0
          const isDebt = acc.type === "credit" || acc.type === "loan"
          return sum + (isDebt ? -Math.abs(balance) : balance)
        }, 0)
        setNetWorthCents(Math.round(total * 100))
      } catch {
        // silently fail
      }
    }
    fetchNetWorth()
  }, [profileId])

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
