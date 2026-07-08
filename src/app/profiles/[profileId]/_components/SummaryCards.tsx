import { formatCents } from "@/lib/money";

type SummaryCardsProps = {
  incomeThisMonthCents: number;
  totalPlannedCents: number;
  leftToPlanCents: number;
  spentThisMonthCents: number;
  categoryCount: number;
  rolloverCents: number;
};

export function SummaryCards({
  incomeThisMonthCents,
  totalPlannedCents,
  leftToPlanCents,
  spentThisMonthCents,
  categoryCount,
  rolloverCents,
}: SummaryCardsProps) {
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-5">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-sm text-slate-400">Income this month</p>
        <p className="mt-2 text-3xl font-bold">
          {formatCents(incomeThisMonthCents + rolloverCents)}
        </p>
        {rolloverCents > 0 && (
          <p className="mt-1 text-xs text-slate-500">
            +{formatCents(rolloverCents)} rollover
          </p>
        )}
      </div>

    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-sm text-slate-400">Planned</p>
        <p className="mt-2 text-3xl font-bold">
            {formatCents(totalPlannedCents)}
        </p>
    </div>

    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-sm text-slate-400">Left to plan</p>
        <p
            className={
            leftToPlanCents < 0
                ? "mt-2 text-3xl font-bold text-rose-300"
                : "mt-2 text-3xl font-bold text-emerald-300"
            }
        >
            {formatCents(leftToPlanCents)}
        </p>
    </div>

    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
    <p className="text-sm text-slate-400">Spent this month</p>
    <p className="mt-2 text-3xl font-bold">
        {formatCents(spentThisMonthCents)}
    </p>
    </div>

    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
    <p className="text-sm text-slate-400">Categories</p>
    <p className="mt-2 text-3xl font-bold">{categoryCount}</p>
    </div>
</div>
  );
}