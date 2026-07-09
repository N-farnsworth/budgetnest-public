"use client";

import { useState } from "react";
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
  isTransfer: boolean;
  splitLines?: {
    categoryId: string;
    amountCents: number;
  }[];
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

type GroupData = {
  name: string;
  categories: PlanCategory[];
};

function groupCategories(categories: PlanCategory[]): GroupData[] {
  const groups = new Map<string, PlanCategory[]>();

  for (const cat of categories) {
    const key = cat.groupName ?? "__ungrouped__";
    const existing = groups.get(key) ?? [];
    existing.push(cat);
    groups.set(key, existing);
  }

  const result: GroupData[] = [];

  // Named groups first, then ungrouped
  for (const [key, cats] of groups) {
    if (key !== "__ungrouped__") {
      result.push({ name: key, categories: cats });
    }
  }

  const ungrouped = groups.get("__ungrouped__");
  if (ungrouped) {
    result.push({ name: "Uncategorized", categories: ungrouped });
  }

  return result;
}

export function CurrentMonthPlan({
  currentYear,
  currentMonth,
  categories,
  transactionsThisMonth,
  setCategoryPlanAction,
}: CurrentMonthPlanProps) {
  const groups = groupCategories(categories);

  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-text-primary">Current month plan</h2>

      {categories.length === 0 ? (
        <p className="mt-4 text-sm text-text-secondary">
          Add categories first. Then you can plan dollars for each category.
        </p>
      ) : (
        <div className="mt-5 space-y-4">
          {groups.map((group) => (
            <PlanGroup
              key={group.name}
              group={group}
              currentYear={currentYear}
              currentMonth={currentMonth}
              transactionsThisMonth={transactionsThisMonth}
              setCategoryPlanAction={setCategoryPlanAction}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PlanGroup({
  group,
  currentYear,
  currentMonth,
  transactionsThisMonth,
  setCategoryPlanAction,
}: {
  group: GroupData;
  currentYear: number;
  currentMonth: number;
  transactionsThisMonth: PlanTransaction[];
  setCategoryPlanAction: (
    categoryId: string,
    prevState: ActionResult,
    formData: FormData,
  ) => Promise<ActionResult>;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className="flex w-full items-center justify-between bg-surface-alt px-4 py-3 text-left"
      >
        <span className="text-sm font-medium text-text-secondary">
          {group.name}
        </span>
        <span className="text-xs text-text-tertiary">
          {collapsed ? "▸" : "▾"} {group.categories.length}
        </span>
      </button>

      {!collapsed && (
        <>
          <div className="grid grid-cols-[1.2fr_auto_auto_auto_140px] gap-4 border-t border-border bg-surface-alt px-4 py-2 text-xs font-medium text-text-tertiary">
            <p>Category</p>
            <p className="text-right">Planned</p>
            <p className="text-right">Spent</p>
            <p className="text-right">Left</p>
            <p className="text-right">Update</p>
          </div>

          {group.categories.map((category) => {
            const plannedCents = category.budgetLines[0]?.plannedCents ?? 0;

            // Direct category spending (non-split transactions, excluding transfers)
            const directSpentCents = transactionsThisMonth
              .filter(
                (transaction) =>
                  transaction.categoryId === category.id &&
                  transaction.amountCents < 0 &&
                  !transaction.isTransfer,
              )
              .reduce(
                (total, transaction) =>
                  total + Math.abs(transaction.amountCents),
                0,
              );

            // Split line spending for this category (excluding transfers)
            const splitSpentCents = transactionsThisMonth
              .filter(
                (transaction) =>
                  transaction.amountCents < 0 &&
                  !transaction.isTransfer &&
                  transaction.splitLines &&
                  transaction.splitLines.length > 0,
              )
              .reduce((total, transaction) => {
                const categoryLines = transaction.splitLines!.filter(
                  (sl) => sl.categoryId === category.id,
                );
                return (
                  total +
                  categoryLines.reduce((sum, sl) => sum + sl.amountCents, 0)
                );
              }, 0);

            const spentCents = directSpentCents + splitSpentCents;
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
        </>
      )}
    </div>
  );
}
