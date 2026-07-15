"use client"

import { useEffect, useState } from "react"
import { useRingAnimation } from "@/lib/use-ring-animation"

type SavingsGoalRingProps = {
  profileId: string
  categories: Array<{ id: string; name: string }>
  categorySpentCents: Record<string, number>
}

function formatCents(n: number): string {
  return (n / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  })
}

type GoalData = {
  goalCents: number | null
  categoryId: string | null
}

export function SavingsGoalRing({ profileId, categories, categorySpentCents }: SavingsGoalRingProps) {
  const [goal, setGoal] = useState<GoalData | undefined>(undefined)
  const [editing, setEditing] = useState(false)
  const [inputAmount, setInputAmount] = useState("")
  const [inputCategory, setInputCategory] = useState("")

  useEffect(() => {
    async function fetchGoal() {
      try {
        const res = await fetch(`/api/savings-goal/${profileId}`)
        if (!res.ok) return
        const data = await res.json()
        setGoal({ goalCents: data.goalCents, categoryId: data.categoryId })
      } catch {
        // silently fail
      }
    }
    fetchGoal()
  }, [profileId])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const cents = Math.round(parseFloat(inputAmount) * 100)
    if (!Number.isFinite(cents) || cents <= 0 || !inputCategory) return

    try {
      const res = await fetch(`/api/savings-goal/${profileId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goalCents: cents, categoryId: inputCategory }),
      })
      if (!res.ok) return
      const data = await res.json()
      setGoal({ goalCents: data.goalCents, categoryId: data.categoryId })
      setEditing(false)
    } catch {
      // silently fail
    }
  }

  async function handleDelete() {
    try {
      const res = await fetch(`/api/savings-goal/${profileId}`, {
        method: "DELETE",
      })
      if (!res.ok) return
      setGoal({ goalCents: null, categoryId: null })
    } catch {
      // silently fail
    }
  }

  if (goal === undefined) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-5">
        <p className="text-xs uppercase tracking-wide text-stone-500 mb-3">Savings Goal</p>
        <div className="h-10 bg-stone-100 rounded-lg animate-pulse" />
      </div>
    )
  }

  if (goal.goalCents === null || !goal.categoryId) {
    if (editing) {
      return (
        <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <p className="text-xs uppercase tracking-wide text-stone-500 mb-3">Savings Goal</p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <select
              value={inputCategory}
              onChange={(e) => setInputCategory(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#8a956b]/50"
            >
              <option value="">Select category...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              type="number"
              step="1"
              min="1"
              placeholder="Monthly goal ($)"
              value={inputAmount}
              onChange={(e) => setInputAmount(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#8a956b]/50"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-lg bg-[#8a956b] px-3 py-1.5 text-sm text-white hover:bg-[#7a8560] transition-colors"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="flex-1 rounded-lg border border-stone-300 px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )
    }

    return (
      <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
        <p className="text-xs uppercase tracking-wide text-stone-500 mb-3">Savings Goal</p>
        <button
          onClick={() => setEditing(true)}
          className="w-full rounded-lg border border-dashed border-stone-300 px-3 py-3 text-sm text-stone-500 hover:border-[#8a956b] hover:text-[#8a956b] transition-colors"
        >
          Set a savings goal
        </button>
      </div>
    )
  }

  const categoryName = categories.find((c) => c.id === goal.categoryId)?.name ?? "Savings"
  const progressCents = categorySpentCents[goal.categoryId!] ?? 0
  const percentage = Math.min((progressCents / goal.goalCents) * 100, 100)
  const radius = 24
  const size = 60

  return (
    <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
      <div className="flex justify-between items-center mb-3">
        <p className="text-xs uppercase tracking-wide text-stone-500">Savings Goal</p>
        <button
          onClick={handleDelete}
          className="text-xs text-stone-400 hover:text-[#8a6060] transition-colors"
          title="Remove goal"
        >
          Remove
        </button>
      </div>
      <div className="flex items-center gap-4">
        <RingDisplay percentage={percentage} radius={radius} size={size} />
        <div className="flex flex-col">
          <p className="text-xs text-stone-500">{categoryName}</p>
          <p className="text-sm font-medium text-stone-800">
            {formatCents(progressCents)} / {formatCents(goal.goalCents)}
          </p>
          <p className="text-xs text-stone-500 mt-0.5">
            {Math.round(percentage)}% of goal
          </p>
        </div>
      </div>
    </div>
  )
}

function RingDisplay({ percentage, radius, size }: { percentage: number; radius: number; size: number }) {
  const strokeWidth = 5
  const { circleRef, circumference } = useRingAnimation(percentage, radius)

  return (
    <svg width={size} height={size} className="flex-shrink-0 -rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#e7e5e4"
        strokeWidth={strokeWidth}
      />
      <circle
        ref={circleRef}
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#8a956b"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference}
      />
    </svg>
  )
}
