import { formatCents } from "@/lib/money";
import { DeleteButton } from "./DeleteButton";

type RecurringItem = {
  id: string;
  payee: string;
  amountCents: number;
  dayOfMonth: number;
  category: { name: string } | null;
};

type RecurringListProps = {
  items: RecurringItem[];
  deleteAction: (recurringId: string) => void | Promise<void>;
};

export function RecurringList({ items, deleteAction }: RecurringListProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="text-xl font-semibold">Recurring Transactions</h2>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">
          No recurring transactions yet. Add one to auto-generate it each month.
        </p>
      ) : (
        <div className="mt-5 overflow-hidden rounded-xl border border-slate-800">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_5rem_7rem_auto] gap-4 bg-slate-950 px-4 py-3 text-sm font-medium text-slate-400">
            <p>Payee</p>
            <p>Category</p>
            <p className="text-right">Day</p>
            <p className="text-right">Amount</p>
            <p className="text-right">Actions</p>
          </div>

          {items.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_5rem_7rem_auto] items-center gap-4 border-t border-slate-800 px-4 py-4"
            >
              <p className="truncate font-medium">{item.payee}</p>
              <p className="truncate text-sm text-slate-300">
                {item.category?.name ?? "Uncategorized"}
              </p>
              <p className="text-right text-sm text-slate-300">
                {ordinal(item.dayOfMonth)}
              </p>
              <p
                className={
                  item.amountCents < 0
                    ? "text-right font-semibold text-rose-300"
                    : "text-right font-semibold text-emerald-300"
                }
              >
                {formatCents(item.amountCents)}
              </p>
              <div className="flex justify-end">
                <DeleteButton
                  action={deleteAction.bind(null, item.id)}
                  confirmMessage={`Delete recurring "${item.payee}"? Future months won't generate it. Existing transactions remain.`}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
