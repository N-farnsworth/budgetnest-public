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
          <label htmlFor="rawPayee" className="mb-1 block text-sm text-slate-400">
            Raw payee (from bank)
          </label>
          <input
            id="rawPayee"
            name="rawPayee"
            type="text"
            required
            placeholder="DEBIT CARD PURCHASE - CHIPOTLE #1234"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition focus:border-emerald-400"
          />
        </div>
        <div>
          <label htmlFor="displayName" className="mb-1 block text-sm text-slate-400">
            Display name
          </label>
          <input
            id="displayName"
            name="displayName"
            type="text"
            required
            placeholder="Chipotle"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition focus:border-emerald-400"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-50"
          >
            {isPending ? "Adding..." : "Add alias"}
          </button>
        </div>
      </div>

      {state.error && (
        <p className="mt-3 rounded-lg border border-rose-400/40 bg-rose-400/10 px-3 py-2 text-sm text-rose-300">
          {state.error}
        </p>
      )}
    </form>
  );
}
