"use client";

import { useActionState } from "react";
import { ActionResult } from "@/lib/action-result";

type CategoryOption = {
  id: string;
  name: string;
};

type RecurringFormProps = {
  categories: CategoryOption[];
  year: number;
  month: number;
  action: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
};

const initialState: ActionResult = { success: true };

export function RecurringForm({ categories, year, month, action }: RecurringFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-border bg-white p-6 shadow-sm"
    >
      <h2 className="text-xl font-semibold text-text-primary">Add recurring</h2>

      <p className="mt-2 text-sm text-text-secondary">
        Auto-generated each month on the specified day.
      </p>

      <input type="hidden" name="_year" value={year} />
      <input type="hidden" name="_month" value={month} />

      {state.error && (
        <p className="mt-3 rounded-lg border border-mauve/40 bg-mauve/10 px-4 py-2 text-sm text-mauve">
          {state.error}
        </p>
      )}

      <div className="mt-5 space-y-3">
        <input
          name="payee"
          placeholder="Payee, like Rent or Netflix"
          required
          className="w-full rounded-xl border border-border bg-white px-4 py-3 text-text-primary outline-none transition placeholder:text-text-tertiary focus:border-sage"
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <input
            name="amount"
            placeholder="Amount"
            inputMode="decimal"
            required
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-text-primary outline-none transition placeholder:text-text-tertiary focus:border-sage"
          />

          <select
            name="type"
            defaultValue="outflow"
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-text-primary outline-none transition focus:border-sage"
          >
            <option value="outflow">Outflow</option>
            <option value="inflow">Inflow</option>
          </select>

          <input
            name="dayOfMonth"
            type="number"
            min={1}
            max={31}
            placeholder="Day (1-31)"
            required
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-text-primary outline-none transition placeholder:text-text-tertiary focus:border-sage"
          />
        </div>

        <select
          name="categoryId"
          defaultValue=""
          className="w-full rounded-xl border border-border bg-white px-4 py-3 text-text-primary outline-none transition focus:border-sage"
        >
          <option value="">Uncategorized</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <input
          name="notes"
          placeholder="Notes, optional"
          className="w-full rounded-xl border border-border bg-white px-4 py-3 text-text-primary outline-none transition placeholder:text-text-tertiary focus:border-sage"
        />

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl bg-sage px-5 py-3 font-semibold text-white transition hover:bg-sage-light disabled:opacity-50"
        >
          {isPending ? "Adding..." : "Add Recurring"}
        </button>
      </div>
    </form>
  );
}
