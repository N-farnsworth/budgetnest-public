"use client";

import { useActionState } from "react";
import { createProfile } from "../actions";
import { ActionResult } from "@/lib/action-result";

const initialState: ActionResult = { success: true };

export function CreateProfileForm() {
  const [state, formAction, isPending] = useActionState(createProfile, initialState);

  return (
    <form
      action={formAction}
      className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-6"
    >
      <h2 className="text-xl font-semibold">Add a profile</h2>

      <p className="mt-2 text-sm text-slate-400">
        Each profile gets its own private budget space.
      </p>

      {state.error && (
        <p className="mt-3 rounded-lg border border-rose-400/40 bg-rose-400/10 px-4 py-2 text-sm text-rose-300">
          {state.error}
        </p>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          name="name"
          required
          maxLength={40}
          placeholder="Profile name"
          className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
        />

        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-emerald-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-50"
        >
          {isPending ? "Adding..." : "Add Profile"}
        </button>
      </div>
    </form>
  );
}
