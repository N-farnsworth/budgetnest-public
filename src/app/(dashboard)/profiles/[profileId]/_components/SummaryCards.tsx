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
      <div className="rounded-2xl border border-border border-l-4 border-l-sage bg-white p-6 shadow-sm">
        <p className="text-sm text-text-secondary">Income this month</p>
        <p className="mt-2 text-3xl font-bold text-text-primary">
          {formatCents(incomeThisMonthCents + rolloverCents)}
        </p>
        {rolloverCents > 0 && (
          <p className="mt-1 text-xs text-text-tertiary">
            +{formatCents(rolloverCents)} rollover
          </p>
        )}
      </div>

      <div className="rounded-2xl border border-border border-l-4 border-l-navy bg-white p-6 shadow-sm">
        <p className="text-sm text-text-secondary">Planned</p>
        <p className="mt-2 text-3xl font-bold text-text-primary">
          {formatCents(totalPlannedCents)}
        </p>
      </div>

      <div className="rounded-2xl border border-border border-l-4 border-l-tan bg-white p-6 shadow-sm">
        <p className="text-sm text-text-secondary">Left to plan</p>
        <p
          className={
            leftToPlanCents < 0
              ? "mt-2 text-3xl font-bold text-mauve"
              : "mt-2 text-3xl font-bold text-sage"
          }
        >
          {formatCents(leftToPlanCents)}
        </p>
      </div>

      <div className="rounded-2xl border border-border border-l-4 border-l-mauve bg-white p-6 shadow-sm">
        <p className="text-sm text-text-secondary">Spent this month</p>
        <p className="mt-2 text-3xl font-bold text-text-primary">
          {formatCents(spentThisMonthCents)}
        </p>
      </div>

      <div className="rounded-2xl border border-border border-l-4 border-l-blush bg-white p-6 shadow-sm">
        <p className="text-sm text-text-secondary">Categories</p>
        <p className="mt-2 text-3xl font-bold text-text-primary">{categoryCount}</p>
      </div>
    </div>
  );
}
