"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useProgressBar } from "@/lib/use-progress-bar"

type CategoryData = {
  id: string
  name: string
  spentCents: number
  plannedCents: number
}

type CategoriesTileProps = {
  categories: CategoryData[]
  profileId: string
  year: number
  month: number
  assignAction: (categoryId: string, plannedCents: number, year: number, month: number) => Promise<void>
}

function ProgressBar({ percentage, overBudget, delay }: { percentage: number; overBudget: boolean; delay: number }) {
  const { ref } = useProgressBar(Math.min(percentage, 100), 500, delay)

  return (
    <div className="h-2 bg-[#faf8f5] rounded-full mt-1 overflow-hidden">
      <div
        ref={ref}
        className={`h-full rounded-full ${overBudget ? "bg-[#8a6060]" : "bg-[#8a956b]"}`}
        style={{ width: "0%" }}
      />
    </div>
  )
}

function formatDollars(cents: number): string {
  return "$" + (Math.abs(cents) / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })
}

function AssignInput({
  categoryId,
  currentCents,
  year,
  month,
  assignAction,
}: {
  categoryId: string
  currentCents: number
  year: number
  month: number
  assignAction: CategoriesTileProps["assignAction"]
}) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(currentCents > 0 ? String(currentCents / 100) : "")
  const [isPending, startTransition] = useTransition()

  function handleSubmit() {
    const cents = Math.round(parseFloat(value || "0") * 100)
    if (!Number.isFinite(cents) || cents < 0) return
    startTransition(async () => {
      await assignAction(categoryId, cents, year, month)
      setEditing(false)
    })
  }

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="text-xs text-[#8a956b] hover:underline"
      >
        {currentCents > 0 ? formatDollars(currentCents) : "Assign"}
      </button>
    )
  }

  return (
    <div className="flex items-center gap-1">
      <span className="text-xs text-stone-400">$</span>
      <input
        type="number"
        step="1"
        min="0"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSubmit()
          if (e.key === "Escape") setEditing(false)
        }}
        onBlur={handleSubmit}
        className="w-16 text-xs border border-stone-300 rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#8a956b]/50"
        autoFocus
        disabled={isPending}
      />
    </div>
  )
}

export function CategoriesTile({ categories, profileId, year, month, assignAction }: CategoriesTileProps) {
  const [expanded, setExpanded] = useState(false)
  const sorted = [...categories].sort((a, b) => b.spentCents - a.spentCents)
  const visible = expanded ? sorted : sorted.slice(0, 5)
  const hasMore = sorted.length > 5

  return (
    <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-xs uppercase tracking-wide text-stone-500">Categories</h3>
        <Link
          href={`/profiles/${profileId}/categories`}
          className="text-xs text-[#8a956b] hover:underline"
        >
          Manage
        </Link>
      </div>
      <div className="space-y-3">
        {visible.map((cat, idx) => {
          const percentage = cat.plannedCents > 0 ? (cat.spentCents / cat.plannedCents) * 100 : 0
          const overBudget = cat.spentCents > cat.plannedCents && cat.plannedCents > 0
          return (
            <div key={cat.id}>
              <div className="flex justify-between items-center text-sm">
                <span className={overBudget ? "text-[#8a6060]" : "text-stone-700"}>
                  {cat.name}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-stone-400">
                    {formatDollars(cat.spentCents)} /
                  </span>
                  <AssignInput
                    categoryId={cat.id}
                    currentCents={cat.plannedCents}
                    year={year}
                    month={month}
                    assignAction={assignAction}
                  />
                </div>
              </div>
              <ProgressBar percentage={percentage} overBudget={overBudget} delay={idx * 100} />
            </div>
          )
        })}
        {sorted.length === 0 && (
          <p className="text-sm text-stone-400">No categories yet</p>
        )}
      </div>
      {hasMore && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-3 w-full text-xs text-[#8a956b] hover:underline transition-colors"
        >
          {expanded ? "Show less" : `Show all ${sorted.length} categories`}
        </button>
      )}
    </div>
  )
}
