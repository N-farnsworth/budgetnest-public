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
      <div className="flex items-center gap-3 border-t border-border px-4 py-4 text-sage">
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
    <div className="border-t border-border px-4 py-4">
      <form action={formAction}>
        <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem_minmax(0,1fr)_auto]">
          <div className="min-w-0">
            <p className="truncate font-medium text-text-primary">{transaction.payee}</p>
            <p className="mt-1 text-sm text-text-tertiary">
              {formatDate(transaction.date)}
            </p>
          </div>

          <div className="sm:hidden" />

          <p
            className={
              transaction.amountCents < 0
                ? "text-right font-semibold text-mauve sm:text-right"
                : "text-right font-semibold text-sage sm:text-right"
            }
          >
            {formatCents(transaction.amountCents)}
          </p>

          <select
            name="categoryId"
            required
            defaultValue=""
            className="w-full rounded-xl border border-border bg-white px-3 py-2 text-text-primary outline-none transition focus:border-sage"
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
            className="rounded-xl bg-sage px-4 py-2 text-sm font-semibold text-white transition hover:bg-sage-light disabled:opacity-50"
          >
            {isPending ? "Saving..." : "Save"}
          </button>
        </div>

        {state.error && (
          <p className="mt-2 rounded-xl border border-mauve/40 bg-mauve/10 px-3 py-2 text-sm text-mauve">
            {state.error}
          </p>
        )}
      </form>
    </div>
  );
}
