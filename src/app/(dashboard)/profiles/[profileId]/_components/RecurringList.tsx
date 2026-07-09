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
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-text-primary">Recurring Transactions</h2>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-text-secondary">
          No recurring transactions yet. Add one to auto-generate it each month.
        </p>
      ) : (
        <div className="mt-5 overflow-hidden rounded-xl border border-border">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_5rem_7rem_auto] gap-4 bg-surface-alt px-4 py-3 text-sm font-medium text-text-tertiary">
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
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_5rem_7rem_auto] items-center gap-4 border-t border-border px-4 py-4">
      <div>
        <p className="truncate font-medium text-text-primary">{item.payee}</p>
        {item.generatedCount > 0 && (
          <span className="mt-1 inline-block rounded-full bg-sage/10 px-2 py-0.5 text-xs font-medium text-sage">
            {item.generatedCount} generated
          </span>
        )}
      </div>
      <p className="truncate text-sm text-text-secondary">
        {item.category?.name ?? "Uncategorized"}
      </p>
      <p className="text-right text-sm text-text-secondary">
        {ordinal(item.dayOfMonth)}
      </p>
      <p
        className={
          item.amountCents < 0
            ? "text-right font-semibold text-mauve"
            : "text-right font-semibold text-sage"
        }
      >
        {formatCents(item.amountCents)}
      </p>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleDelete}
          className="rounded-lg border border-mauve/40 px-3 py-2 text-sm font-medium text-mauve transition hover:border-mauve hover:bg-mauve/10"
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
