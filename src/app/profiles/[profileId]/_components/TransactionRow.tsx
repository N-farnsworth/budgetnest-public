"use client";

import { useState } from "react";
import { useActionState } from "react";
import { formatDate } from "@/lib/dates";
import { formatCents, formatAmountForInput } from "@/lib/money";
import { ActionResult } from "@/lib/action-result";
import { DeleteButton } from "./DeleteButton";

type CategoryOption = {
  id: string;
  name: string;
};

type TransactionRowProps = {
  transaction: {
    id: string;
    payee: string;
    date: Date | string;
    notes: string | null;
    amountCents: number;
    categoryId: string | null;
    category: { name: string } | null;
    pending: boolean;
    assignedBudgetYear: number | null;
    assignedBudgetMonth: number | null;
  };
  categories: CategoryOption[];
  editAction: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
  deleteAction: () => void | Promise<void>;
};

const initialState: ActionResult = { success: true };

function toDateInputValue(date: Date | string): string {
  const d = new Date(date);
  return d.toISOString().split("T")[0];
}

export function TransactionRow({
  transaction,
  categories,
  editAction,
  deleteAction,
}: TransactionRowProps) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, isPending] = useActionState(
    async (prevState: ActionResult, formData: FormData) => {
      const result = await editAction(prevState, formData);
      if (result.success) {
        setEditing(false);
      }
      return result;
    },
    initialState,
  );

  if (editing) {
    const isOutflow = transaction.amountCents < 0;

    return (
      <div className="border-t border-slate-800 px-4 py-4">
        <form action={formAction} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              name="date"
              type="date"
              required
              defaultValue={toDateInputValue(transaction.date)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition focus:border-emerald-400"
            />

            <input
              name="payee"
              required
              defaultValue={transaction.payee}
              placeholder="Payee"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <input
              name="amount"
              required
              inputMode="decimal"
              defaultValue={formatAmountForInput(Math.abs(transaction.amountCents))}
              placeholder="Amount"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
            />

            <select
              name="type"
              defaultValue={isOutflow ? "outflow" : "inflow"}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition focus:border-emerald-400"
            >
              <option value="outflow">Outflow</option>
              <option value="inflow">Inflow</option>
            </select>

            <select
              name="categoryId"
              defaultValue={transaction.categoryId ?? ""}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition focus:border-emerald-400"
            >
              <option value="">Uncategorized</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <input
            name="notes"
            defaultValue={transaction.notes ?? ""}
            placeholder="Notes, optional"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
          />

          {!isOutflow && (
            <div>
              <label className="mb-1 block text-xs text-slate-400">
                Budget month (which month does this income fund?)
              </label>
              <input
                name="assignedBudgetMonth"
                type="month"
                defaultValue={
                  transaction.assignedBudgetYear && transaction.assignedBudgetMonth
                    ? `${transaction.assignedBudgetYear}-${String(transaction.assignedBudgetMonth).padStart(2, "0")}`
                    : toDateInputValue(transaction.date).slice(0, 7)
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition focus:border-emerald-400"
              />
            </div>
          )}

          {state.error && (
            <p className="rounded-lg border border-rose-400/40 bg-rose-400/10 px-3 py-2 text-sm text-rose-300">
              {state.error}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-50"
            >
              {isPending ? "Saving..." : "Save"}
            </button>

            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-500"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem_auto] items-center gap-4 border-t border-slate-800 px-4 py-4">
      <div className="min-w-0">
        <p className={`truncate font-medium ${transaction.pending ? "text-slate-400 italic" : ""}`}>
          {transaction.payee}
        </p>
        <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
          {formatDate(transaction.date)}
          {transaction.pending && (
            <span className="rounded-full border border-amber-400/40 px-2 py-0.5 text-xs text-amber-300">
              Pending
            </span>
          )}
        </p>
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm text-slate-300">
          {transaction.category?.name ?? "Uncategorized"}
        </p>

        {transaction.notes ? (
          <p className="mt-1 truncate text-sm text-slate-500">
            {transaction.notes}
          </p>
        ) : null}
      </div>

      <p
        className={
          transaction.amountCents < 0
            ? "text-right font-semibold text-rose-300"
            : "text-right font-semibold text-emerald-300"
        }
      >
        {formatCents(transaction.amountCents)}
      </p>

      <div className="flex gap-2 justify-end">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-emerald-400 hover:text-emerald-300"
        >
          Edit
        </button>

        <DeleteButton action={deleteAction} />
      </div>
    </div>
  );
}
