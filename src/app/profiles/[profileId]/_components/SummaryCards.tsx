import { formatCents } from "@/lib/money";

type SummaryCardsProps = {
  incomeThisMonthCents: number;
  spentThisMonthCents: number;
  categoryCount: number;
};

export function SummaryCards({
  incomeThisMonthCents,
  spentThisMonthCents,
  categoryCount,
}: SummaryCardsProps) {
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-3">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
        <p className="text-sm text-slate-400">Income this month</p>
        <p className="mt-2 text-3xl font-bold">
          {formatCents(incomeThisMonthCents)}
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