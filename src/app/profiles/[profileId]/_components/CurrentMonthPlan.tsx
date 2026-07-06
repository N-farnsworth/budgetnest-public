import { formatAmountForInput, formatCents } from "@/lib/money";
import { setCategoryPlan } from "../actions";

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
};

export function CurrentMonthPlan({
  profileId,
  currentYear,
  currentMonth,
  categories,
  transactionsThisMonth,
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

            const setCategoryPlanForCategory = setCategoryPlan.bind(
              null,
              profileId,
              category.id,
            );

            return (
              <div
                key={category.id}
                className="grid grid-cols-[1.2fr_auto_auto_auto_140px] items-center gap-4 border-t border-slate-800 px-4 py-4"
              >
                <div>
                  <p className="font-medium">{category.name}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {category.groupName ?? "Uncategorized group"}
                  </p>
                </div>

                <p className="text-right font-medium">
                  {formatCents(plannedCents)}
                </p>

                <p className="text-right font-medium">
                  {formatCents(spentCents)}
                </p>

                <p
                  className={
                    leftCents < 0
                      ? "text-right font-semibold text-rose-300"
                      : "text-right font-semibold text-emerald-300"
                  }
                >
                  {formatCents(leftCents)}
                </p>

                <form action={setCategoryPlanForCategory}>
                  <input type="hidden" name="year" value={currentYear} />
                  <input type="hidden" name="month" value={currentMonth} />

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
                      className="rounded-lg bg-emerald-400 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300"
                    >
                      Save
                    </button>
                  </div>
                </form>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}