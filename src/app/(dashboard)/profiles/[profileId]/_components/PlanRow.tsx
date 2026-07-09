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
    barColor = "bg-mauve";
    indicatorLabel = `Over by ${formatCents(spentCents - plannedCents)}`;
  } else if (spentPercent >= 80) {
    barColor = "bg-tan";
  } else {
    barColor = "bg-sage";
  }

  return (
    <div className="border-t border-border">
      <div className="grid grid-cols-[1.2fr_auto_auto_auto_140px] items-center gap-4 px-4 py-4">
        <div>
          <p className="font-medium text-text-primary">{category.name}</p>
          <p className="mt-1 text-sm text-text-secondary">
            {category.groupName ?? "Uncategorized group"}
          </p>
          {plannedCents > 0 && (
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-alt">
                <div
                  className={`h-full rounded-full transition-all ${barColor}`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
              {indicatorLabel && (
                <span className="text-xs font-medium text-mauve">
                  {indicatorLabel}
                </span>
              )}
            </div>
          )}
        </div>

        <p className="text-right text-sm text-text-secondary">{formatCents(plannedCents)}</p>

        <p className="text-right text-sm text-text-secondary">{formatCents(spentCents)}</p>

        <p
          className={
            leftCents < 0
              ? "text-right font-semibold text-mauve"
              : "text-right font-semibold text-sage"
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
              className="min-w-0 rounded-lg border border-border bg-white px-3 py-2 text-right text-sm text-text-primary outline-none transition focus:border-sage"
            />

            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-sage px-3 py-2 text-sm font-semibold text-white transition hover:bg-sage-light disabled:opacity-50"
            >
              {isPending ? "..." : "Save"}
            </button>
          </div>
        </form>
      </div>

      {state.error && (
        <p className="mx-4 mb-3 rounded-lg border border-mauve/40 bg-mauve/10 px-3 py-2 text-sm text-mauve">
          {state.error}
        </p>
      )}
    </div>
  );
}
