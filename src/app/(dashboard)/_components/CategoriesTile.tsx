"use client"

import { useState, useTransition } from "react"
import Link from "next/link"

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

function formatDollars(cents: number): string {
  const sign = cents < 0 ? "-" : ""
  return sign + "$" + (Math.abs(cents) / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })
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
        onClick={() => { setEditing(true); setValue(currentCents > 0 ? String(currentCents / 100) : "") }}
        className={`text-xs font-medium tabular-nums ${currentCents > 0 ? "text-stone-700" : "text-[#8a956b] hover:underline"}`}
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
        className="w-14 text-xs border border-stone-300 rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#8a956b]/50"
        autoFocus
        disabled={isPending}
      />
    </div>
  )
}

function CategoryRow({
  cat,
  year,
  month,
  assignAction,
}: {
  cat: CategoryData
  year: number
  month: number
  assignAction: CategoriesTileProps["assignAction"]
}) {
  const leftCents = cat.plannedCents - cat.spentCents
  const overSpent = cat.plannedCents > 0 && cat.spentCents > cat.plannedCents
  const percentage = cat.plannedCents > 0 ? Math.min((cat.spentCents / cat.plannedCents) * 100, 100) : 0

  return (
    <div className="py-2 border-b border-stone-100 last:border-0">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-stone-700 truncate flex-shrink min-w-0">
          {cat.name}
        </span>
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="text-right">
            <AssignInput
              categoryId={cat.id}
              currentCents={cat.plannedCents}
              year={year}
              month={month}
              assignAction={assignAction}
            />
            <p className="text-[10px] text-stone-400 uppercase">assigned</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium tabular-nums text-stone-700">
              {formatDollars(cat.spentCents)}
            </p>
            <p className="text-[10px] text-stone-400 uppercase">spent</p>
          </div>
          <div className="text-right min-w-[50px]">
            <p className={`text-xs font-medium tabular-nums ${
              overSpent ? "text-[#8a6060]" : cat.plannedCents > 0 ? "text-[#8a956b]" : "text-stone-400"
            }`}>
              {cat.plannedCents > 0 ? formatDollars(leftCents) : "—"}
            </p>
            <p className="text-[10px] text-stone-400 uppercase">left</p>
          </div>
        </div>
      </div>
      {cat.plannedCents > 0 && (
        <div className="h-1.5 bg-[#faf8f5] rounded-full mt-2 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${overSpent ? "bg-[#8a6060]" : "bg-[#8a956b]"}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      )}
    </div>
  )
}

export function CategoriesTile({ categories, profileId, year, month, assignAction }: CategoriesTileProps) {
  const [expanded, setExpanded] = useState(false)
  const sorted = [...categories].sort((a, b) => b.spentCents - a.spentCents)
  const visible = expanded ? sorted : sorted.slice(0, 5)
  const hasMore = sorted.length > 5

  const totalAssigned = categories.reduce((s, c) => s + c.plannedCents, 0)
  const totalSpent = categories.reduce((s, c) => s + c.spentCents, 0)

  return (
    <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-xs uppercase tracking-wide text-stone-500">Category Envelopes</h3>
        <Link
          href={`/profiles/${profileId}/categories`}
          className="text-xs text-[#8a956b] hover:underline"
        >
          Manage
        </Link>
      </div>

      {/* Summary row */}
      <div className="flex justify-between items-center text-xs text-stone-500 mb-3 pb-2 border-b border-stone-200">
        <span>{categories.length} categories</span>
        <div className="flex gap-3">
          <span>Assigned: <strong className="text-stone-700">{formatDollars(totalAssigned)}</strong></span>
          <span>Spent: <strong className="text-stone-700">{formatDollars(totalSpent)}</strong></span>
        </div>
      </div>

      <div>
        {visible.map((cat) => (
          <CategoryRow
            key={cat.id}
            cat={cat}
            year={year}
            month={month}
            assignAction={assignAction}
          />
        ))}
        {sorted.length === 0 && (
          <p className="text-sm text-stone-400 py-2">No categories yet</p>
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
