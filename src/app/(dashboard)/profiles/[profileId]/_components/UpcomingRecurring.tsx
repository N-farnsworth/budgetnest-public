import { formatCents } from "@/lib/money";

type RecurringItem = {
  id: string;
  payee: string;
  amountCents: number;
  dayOfMonth: number;
  category: { name: string } | null;
};

type GeneratedTransaction = {
  recurringTransactionId: string | null;
};

type UpcomingRecurringProps = {
  recurringTransactions: RecurringItem[];
  transactions: GeneratedTransaction[];
  year: number;
  month: number;
  today: Date;
};

export function UpcomingRecurring({
  recurringTransactions,
  transactions,
  year,
  month,
  today,
}: UpcomingRecurringProps) {
  const todayDay = today.getUTCDate();
  const todayYear = today.getUTCFullYear();
  const todayMonth = today.getUTCMonth() + 1;

  // Only show upcoming items if we're viewing the current month
  const isCurrentMonth = year === todayYear && month === todayMonth;
  if (!isCurrentMonth) return null;

  // IDs of recurring transactions that already generated a transaction this month
  const alreadyGeneratedIds = new Set(
    transactions
      .map((t) => t.recurringTransactionId)
      .filter((id): id is string => id !== null)
  );

  const upcoming = recurringTransactions
    .filter(
      (r) =>
        r.dayOfMonth > todayDay && !alreadyGeneratedIds.has(r.id)
    )
    .sort((a, b) => a.dayOfMonth - b.dayOfMonth);

  if (upcoming.length === 0) return null;

  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="font-semibold text-text-primary">Coming Up</h2>
      <p className="mt-1 text-sm text-text-secondary">
        Recurring expenses still expected this month
      </p>

      <ul className="mt-4 space-y-3">
        {upcoming.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-alt px-4 py-3"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-text-primary">
                {item.payee}
              </p>
              <p className="text-sm text-text-secondary">
                {item.category?.name ?? "Uncategorized"} &middot;{" "}
                {ordinal(item.dayOfMonth)}
              </p>
            </div>
            <p
              className={
                item.amountCents < 0
                  ? "whitespace-nowrap font-semibold text-mauve"
                  : "whitespace-nowrap font-semibold text-sage"
              }
            >
              {formatCents(item.amountCents)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
