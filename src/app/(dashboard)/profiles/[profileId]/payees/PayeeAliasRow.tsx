"use client";

import { useActionState } from "react";
import { ActionResult } from "@/lib/action-result";

type PayeeAliasRowProps = {
  alias: {
    id: string;
    rawPayee: string;
    displayName: string;
  };
  deleteAction: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
};

const initialState: ActionResult = { success: true };

export function PayeeAliasRow({ alias, deleteAction }: PayeeAliasRowProps) {
  const [state, formAction, isPending] = useActionState(deleteAction, initialState);

  return (
    <div className="flex items-center justify-between gap-4 border-t border-border px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-text-secondary">{alias.rawPayee}</p>
        <p className="truncate font-medium text-text-primary">
          <span className="text-text-tertiary mr-2">&rarr;</span>
          {alias.displayName}
        </p>
      </div>
      <form action={formAction}>
        <input type="hidden" name="aliasId" value={alias.id} />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl border border-mauve/40 px-3 py-1.5 text-sm text-mauve transition hover:bg-mauve/10 disabled:opacity-50"
        >
          {isPending ? "..." : "Delete"}
        </button>
      </form>
      {state.error && (
        <p className="text-sm text-mauve">{state.error}</p>
      )}
    </div>
  );
}
