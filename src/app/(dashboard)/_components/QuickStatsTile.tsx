"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { animate } from "animejs"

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

function useCountUp(target: number | null): string {
  const [display, setDisplay] = useState("—")
  const objRef = useRef({ value: 0 })
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (target === null) return

    if (!hasAnimated.current) {
      hasAnimated.current = true
      objRef.current.value = 0
      animate(objRef.current, {
        value: target,
        duration: 800,
        ease: "outCubic",
        onUpdate: () => setDisplay(formatCents(Math.round(objRef.current.value))),
      })
    } else {
      setDisplay(formatCents(target))
    }
  }, [target])

  return display
}

export function QuickStatsTile({ profileId, overBudgetCount }: QuickStatsTileProps) {
  const [netWorthCents, setNetWorthCents] = useState<number | null>(null)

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

  const displayNetWorth = useCountUp(netWorthCents)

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
