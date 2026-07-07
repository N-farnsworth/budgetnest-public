"use client";

import { useActionState } from "react";
import { setupPassword } from "../actions";
import { ActionResult } from "@/lib/action-result";

export function SetupForm({
  hasExistingHousehold,
}: {
  hasExistingHousehold: boolean;
}) {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    setupPassword,
    { success: false },
  );

  return (
    <form action={formAction} className="mt-8 space-y-4">
      {!hasExistingHousehold && (
        <div>
          <label
            htmlFor="householdName"
            className="block text-sm font-medium text-slate-300"
          >
            Household name
          </label>
          <input
            id="householdName"
            name="householdName"
            type="text"
            placeholder="My Household"
            className="mt-1 block w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
          />
        </div>
      )}

      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-slate-300"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          className="mt-1 block w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
        />
      </div>

      <div>
        <label
          htmlFor="confirm"
          className="block text-sm font-medium text-slate-300"
        >
          Confirm password
        </label>
        <input
          id="confirm"
          name="confirm"
          type="password"
          required
          minLength={8}
          className="mt-1 block w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-400"
        />
      </div>

      {state.error && (
        <p className="text-sm text-rose-400">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-emerald-500 px-4 py-2.5 font-medium text-white transition hover:bg-emerald-400 disabled:opacity-50"
      >
        {pending ? "Setting up…" : "Create Household"}
      </button>
    </form>
  );
}
