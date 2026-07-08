"use client";

import { useActionState } from "react";
import { formatDate } from "@/lib/dates";
import { formatCents } from "@/lib/money";
import { ActionResult } from "@/lib/action-result";

type CategoryOption = {
  id: string;
  name: string;
};

type CategorizeRowProps = {
  transaction: {
    id: string;
    payee: string;
    date: Date | string;
    amountCents: number;
  };
  categories: CategoryOption[];
  action: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
};

const initialState: ActionResult = { success: true };

export function CategorizeRow({ transaction, categories, action }: CategorizeRowProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);

  if (state.success && state !== initialState) {
    return (
      <div className="flex items-center gap-3 border-t border-slate-800 px-4 py-4 text-emerald-300">
        <svg
          className="h-5 w-5 flex-shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
        <span className="text-sm">
          {transaction.payee} categorized
        </span>
      </div>
    );
  }

  return (
    <div className="border-t border-slate-800 px-4 py-4">
      <form action={formAction}>
        <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem_minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <p className="truncate font-medium">{transaction.payee}</p>
            <p className="mt-1 text-sm text-slate-500">
              {formatDate(transaction.date)}
            </p>
          </div>

          <div className="sm:hidden" />

          <p
            className={
              transaction.amountCents < 0
                ? "text-right font-semibold text-rose-300 sm:text-right"
                : "text-right font-semibold text-emerald-300 sm:text-right"
            }
          >
            {formatCents(transaction.amountCents)}
          </p>

          <select
            name="categoryId"
            required
            defaultValue=""
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition focus:border-emerald-400"
          >
            <option value="" disabled>
              Select category...
            </option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-50"
          >
            {isPending ? "Saving..." : "Save"}
          </button>
        </div>

        {state.error && (
          <p className="mt-2 rounded-lg border border-rose-400/40 bg-rose-400/10 px-3 py-2 text-sm text-rose-300">
            {state.error}
          </p>
        )}
      </form>
    </div>
  );
}
