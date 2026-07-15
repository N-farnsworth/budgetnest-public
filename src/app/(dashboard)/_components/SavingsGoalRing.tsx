"use client"

import { useEffect, useState } from "react"
import { useRingAnimation } from "@/lib/use-ring-animation"

type SavingsGoalRingProps = {
  profileId: string
  currentSavingsCents: number
}

function formatCents(n: number): string {
  return (n / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  })
}

export function SavingsGoalRing({ profileId, currentSavingsCents }: SavingsGoalRingProps) {
  const [goalCents, setGoalCents] = useState<number | null | undefined>(undefined)
  const [editing, setEditing] = useState(false)
  const [inputValue, setInputValue] = useState("")

  useEffect(() => {
    async function fetchGoal() {
      try {
        const res = await fetch(`/api/savings-goal/${profileId}`)
        if (!res.ok) return
        const data = await res.json()
        setGoalCents(data.goalCents)
      } catch {
        // silently fail
      }
    }
    fetchGoal()
  }, [profileId])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const cents = Math.round(parseFloat(inputValue) * 100)
    if (!Number.isFinite(cents) || cents <= 0) return

    try {
      const res = await fetch(`/api/savings-goal/${profileId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goalCents: cents }),
      })
      if (!res.ok) return
      const data = await res.json()
      setGoalCents(data.goalCents)
      setEditing(false)
    } catch {
      // silently fail
    }
  }

  // Loading state
  if (goalCents === undefined) return null

  // No goal set
  if (goalCents === null) {
    if (editing) {
      return (
        <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <p className="text-xs uppercase tracking-wide text-stone-500 mb-3">Savings Goal</p>
          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <input
              type="number"
              step="1"
              min="1"
              placeholder="Monthly goal ($)"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#8a956b]/50"
              autoFocus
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

  // Goal set - show ring
  const percentage = Math.min((currentSavingsCents / goalCents) * 100, 100)
  const radius = 24
  const size = 60

  return (
    <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
      <p className="text-xs uppercase tracking-wide text-stone-500 mb-3">Savings Goal</p>
      <div className="flex items-center gap-4">
        <RingDisplay percentage={percentage} radius={radius} size={size} />
        <div className="flex flex-col">
          <p className="text-sm font-medium text-stone-800">
            {formatCents(currentSavingsCents)} / {formatCents(goalCents)}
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
