"use client";

import { formatAmountForInput, formatCents } from "@/lib/money";
import { ActionResult } from "@/lib/action-result";
import { PlanRow } from "./PlanRow";

type PlanCategory = {
  id: string;
  name: string;
  groupName: string | null;
  budgetLines: {
    plannedCents: number;
  }[];
};

type PlanTransaction = {
  categoryId: string | null;
  amountCents: number;
};

type CurrentMonthPlanProps = {
  profileId: string;
  currentYear: number;
  currentMonth: number;
  categories: PlanCategory[];
  transactionsThisMonth: PlanTransaction[];
  setCategoryPlanAction: (
    categoryId: string,
    prevState: ActionResult,
    formData: FormData,
  ) => Promise<ActionResult>;
};

export function CurrentMonthPlan({
  currentYear,
  currentMonth,
  categories,
  transactionsThisMonth,
  setCategoryPlanAction,
}: CurrentMonthPlanProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="text-xl font-semibold">Current month plan</h2>

      {categories.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">
          Add categories first. Then you can plan dollars for each category.
        </p>
      ) : (
        <div className="mt-5 overflow-hidden rounded-xl border border-slate-800">
          <div className="grid grid-cols-[1.2fr_auto_auto_auto_140px] gap-4 bg-slate-950 px-4 py-3 text-sm font-medium text-slate-400">
            <p>Category</p>
            <p className="text-right">Planned</p>
            <p className="text-right">Spent</p>
            <p className="text-right">Left</p>
            <p className="text-right">Update</p>
          </div>

          {categories.map((category) => {
            const plannedCents = category.budgetLines[0]?.plannedCents ?? 0;

            const spentCents = transactionsThisMonth
              .filter(
                (transaction) =>
                  transaction.categoryId === category.id &&
                  transaction.amountCents < 0,
              )
              .reduce(
                (total, transaction) =>
                  total + Math.abs(transaction.amountCents),
                0,
              );

            const leftCents = plannedCents - spentCents;

            return (
              <PlanRow
                key={category.id}
                category={category}
                plannedCents={plannedCents}
                spentCents={spentCents}
                leftCents={leftCents}
                currentYear={currentYear}
                currentMonth={currentMonth}
                action={setCategoryPlanAction.bind(null, category.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
