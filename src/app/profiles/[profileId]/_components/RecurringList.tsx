"use client";

import { formatCents } from "@/lib/money";

type RecurringItem = {
  id: string;
  payee: string;
  amountCents: number;
  dayOfMonth: number;
  generatedCount: number;
  category: { name: string } | null;
};

type RecurringListProps = {
  items: RecurringItem[];
  deleteAction: (recurringId: string, deleteGenerated: boolean) => void | Promise<void>;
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
            <RecurringRow key={item.id} item={item} deleteAction={deleteAction} />
          ))}
        </div>
      )}
    </div>
  );
}

function RecurringRow({
  item,
  deleteAction,
}: {
  item: RecurringItem;
  deleteAction: (recurringId: string, deleteGenerated: boolean) => void | Promise<void>;
}) {
  function handleDelete() {
    if (item.generatedCount > 0) {
      const choice = window.confirm(
        `Delete recurring "${item.payee}"?\n\n` +
          `There are ${item.generatedCount} generated transaction(s).\n` +
          `Click OK to also delete them, or Cancel to keep them.`
      );

      // First confirm they want to delete the recurring at all
      const proceed = window.confirm(
        choice
          ? `Confirm: delete "${item.payee}" AND its ${item.generatedCount} generated transaction(s)?`
          : `Confirm: delete "${item.payee}" but KEEP existing transactions?`
      );

      if (proceed) {
        deleteAction(item.id, choice);
      }
    } else {
      if (window.confirm(`Delete recurring "${item.payee}"? No transactions have been generated yet.`)) {
        deleteAction(item.id, false);
      }
    }
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_5rem_7rem_auto] items-center gap-4 border-t border-slate-800 px-4 py-4">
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
        <button
          type="button"
          onClick={handleDelete}
          className="rounded-lg border border-rose-400/40 px-3 py-2 text-sm font-medium text-rose-300 transition hover:border-rose-300 hover:bg-rose-400/10"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
