"use client";

import { useActionState } from "react";
import { ActionResult } from "@/lib/action-result";

type PayeeAliasFormProps = {
  action: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
};

const initialState: ActionResult = { success: true };

export function PayeeAliasForm({ action }: PayeeAliasFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction}>
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto]">
        <div>
          <label htmlFor="rawPayee" className="mb-1 block text-sm text-text-secondary">
            Raw payee (from bank)
          </label>
          <input
            id="rawPayee"
            name="rawPayee"
            type="text"
            required
            placeholder="DEBIT CARD PURCHASE - CHIPOTLE #1234"
            className="w-full rounded-xl border border-border bg-white px-3 py-2 text-text-primary outline-none transition focus:border-sage"
          />
        </div>
        <div>
          <label htmlFor="displayName" className="mb-1 block text-sm text-text-secondary">
            Display name
          </label>
          <input
            id="displayName"
            name="displayName"
            type="text"
            required
            placeholder="Chipotle"
            className="w-full rounded-xl border border-border bg-white px-3 py-2 text-text-primary outline-none transition focus:border-sage"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-xl bg-sage px-4 py-2 text-sm font-semibold text-white transition hover:bg-sage-light disabled:opacity-50"
          >
            {isPending ? "Adding..." : "Add alias"}
          </button>
        </div>
      </div>

      {state.error && (
        <p className="mt-3 rounded-xl border border-mauve/40 bg-mauve/10 px-3 py-2 text-sm text-mauve">
          {state.error}
        </p>
      )}
    </form>
  );
}
