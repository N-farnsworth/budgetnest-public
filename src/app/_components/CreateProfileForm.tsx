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
      className="mt-10 rounded-2xl border border-border bg-white p-6 shadow-sm"
    >
      <h2 className="text-xl font-semibold text-navy">Add a profile</h2>

      <p className="mt-2 text-sm text-text-secondary">
        Each profile gets its own private budget space.
      </p>

      {state.error && (
        <p className="mt-3 rounded-lg border border-mauve/40 bg-mauve/10 px-4 py-2 text-sm text-mauve">
          {state.error}
        </p>
      )}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          name="name"
          required
          maxLength={40}
          placeholder="Profile name"
          className="min-w-0 flex-1 rounded-xl border border-border bg-white px-4 py-3 text-text-primary outline-none transition placeholder:text-text-tertiary focus:border-sage focus:ring-1 focus:ring-sage/30"
        />

        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-sage px-5 py-3 font-semibold text-white transition hover:bg-sage-light disabled:opacity-50"
        >
          {isPending ? "Adding..." : "Add Profile"}
        </button>
      </div>
    </form>
  );
}
