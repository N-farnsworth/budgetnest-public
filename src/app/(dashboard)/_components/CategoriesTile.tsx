"use client"

import Link from "next/link"
import { useProgressBar } from "@/lib/use-progress-bar"

type CategoryData = {
  name: string
  spentCents: number
  plannedCents: number
}

type CategoriesTileProps = {
  categories: CategoryData[]
  profileId: string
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

export function CategoriesTile({ categories, profileId }: CategoriesTileProps) {
  const sorted = [...categories].sort((a, b) => b.spentCents - a.spentCents).slice(0, 5)

  return (
    <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-xs uppercase tracking-wide text-stone-500">Top Categories</h3>
        <Link
          href={`/profiles/${profileId}/categories`}
          className="text-xs text-[#8a956b] hover:underline"
        >
          View all
        </Link>
      </div>
      <div className="space-y-3">
        {sorted.map((cat, idx) => {
          const percentage = cat.plannedCents > 0 ? (cat.spentCents / cat.plannedCents) * 100 : 0
          const overBudget = cat.spentCents > cat.plannedCents && cat.plannedCents > 0
          return (
            <div key={cat.name}>
              <div className="flex justify-between text-sm">
                <span className={overBudget ? "text-[#8a6060]" : "text-stone-700"}>
                  {cat.name}
                </span>
                <span className={overBudget ? "text-[#8a6060] text-xs" : "text-stone-400 text-xs"}>
                  {formatDollars(cat.spentCents)} / {formatDollars(cat.plannedCents)}
                  {overBudget ? " — over!" : ""}
                </span>
              </div>
              <ProgressBar percentage={percentage} overBudget={overBudget} delay={idx * 100} />
            </div>
          )
        })}
        {sorted.length === 0 && (
          <p className="text-sm text-stone-400">No categories yet</p>
        )}
      </div>
    </div>
  )
}
