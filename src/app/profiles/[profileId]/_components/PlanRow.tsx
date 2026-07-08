"use client";

import { useActionState } from "react";
import { formatAmountForInput, formatCents } from "@/lib/money";
import { ActionResult } from "@/lib/action-result";

type PlanRowProps = {
  category: {
    id: string;
    name: string;
    groupName: string | null;
  };
  plannedCents: number;
  spentCents: number;
  leftCents: number;
  currentYear: number;
  currentMonth: number;
  action: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
};

const initialState: ActionResult = { success: true };

export function PlanRow({
  category,
  plannedCents,
  spentCents,
  leftCents,
  currentYear,
  currentMonth,
  action,
}: PlanRowProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);

  const spentPercent = plannedCents > 0 ? (spentCents / plannedCents) * 100 : 0;
  const barWidth = Math.min(spentPercent, 100);

  let barColor: string;
  let indicatorLabel: string | null = null;

  if (spentPercent > 100) {
    barColor = "bg-rose-400";
    indicatorLabel = `Over by ${formatCents(spentCents - plannedCents)}`;
  } else if (spentPercent >= 80) {
    barColor = "bg-amber-400";
  } else {
    barColor = "bg-emerald-400";
  }

  return (
    <div className="border-t border-slate-800">
      <div className="grid grid-cols-[1.2fr_auto_auto_auto_140px] items-center gap-4 px-4 py-4">
        <div>
          <p className="font-medium">{category.name}</p>
          <p className="mt-1 text-sm text-slate-500">
            {category.groupName ?? "Uncategorized group"}
          </p>
          {plannedCents > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-700">
                <div
                  className={`h-full rounded-full transition-all ${barColor}`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
              {indicatorLabel && (
                <span className="text-xs font-medium text-rose-300">
                  {indicatorLabel}
                </span>
              )}
            </div>
          )}
        </div>

        <p className="text-right font-medium">{formatCents(plannedCents)}</p>

        <p className="text-right font-medium">{formatCents(spentCents)}</p>

        <p
          className={
            leftCents < 0
              ? "text-right font-semibold text-rose-300"
              : "text-right font-semibold text-emerald-300"
          }
        >
          {formatCents(leftCents)}
        </p>

        <form action={formAction}>
          <input type="hidden" name="year" value={currentYear} />
          <input type="hidden" name="month" value={currentMonth} />
          <input type="hidden" name="_year" value={currentYear} />
          <input type="hidden" name="_month" value={currentMonth} />

          <div className="flex gap-2">
            <input
              name="planned"
              required
              inputMode="decimal"
              defaultValue={formatAmountForInput(plannedCents)}
              className="min-w-0 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-right text-sm text-white outline-none transition focus:border-emerald-400"
            />

            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-emerald-400 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-50"
            >
              {isPending ? "..." : "Save"}
            </button>
          </div>
        </form>
      </div>

      {state.error && (
        <p className="mx-4 mb-3 rounded-lg border border-rose-400/40 bg-rose-400/10 px-3 py-2 text-sm text-rose-300">
          {state.error}
        </p>
      )}
    </div>
  );
}
