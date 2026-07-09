"use client";

import { useActionState } from "react";
import { login } from "../actions";
import { ActionResult } from "@/lib/action-result";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    login,
    { success: false },
  );

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-text-secondary"
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoFocus
          className="mt-1 block w-full rounded-xl border border-border bg-white px-4 py-3 text-text-primary placeholder:text-text-tertiary outline-none focus:border-sage focus:ring-1 focus:ring-sage/30"
        />
      </div>

      {state.error && (
        <p className="text-sm text-mauve">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-sage px-4 py-3 font-semibold text-white transition hover:bg-sage-light disabled:opacity-50"
      >
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
