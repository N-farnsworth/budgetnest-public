"use client";

import { useState } from "react";
import { useActionState } from "react";
import { ActionResult } from "@/lib/action-result";
import { DeleteButton } from "./DeleteButton";

type CategoryRowProps = {
  category: {
    id: string;
    name: string;
    groupName: string | null;
  };
  renameAction: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
  deleteAction: () => void | Promise<void>;
};

const initialState: ActionResult = { success: true };

export function CategoryRow({ category, renameAction, deleteAction }: CategoryRowProps) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, isPending] = useActionState(
    async (prevState: ActionResult, formData: FormData) => {
      const result = await renameAction(prevState, formData);
      if (result.success) {
        setEditing(false);
      }
      return result;
    },
    initialState,
  );

  return (
    <div className="rounded-xl border border-border bg-surface-alt p-4">
      {editing ? (
        <form action={formAction}>
          <div className="flex items-center gap-2">
            <input
              name="name"
              required
              maxLength={40}
              defaultValue={category.name}
              autoFocus
              className="min-w-0 flex-1 rounded-lg border border-border bg-white px-3 py-2 text-text-primary outline-none transition focus:border-sage"
            />

            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-sage px-3 py-2 text-sm font-semibold text-white transition hover:bg-sage-light disabled:opacity-50"
            >
              {isPending ? "..." : "Save"}
            </button>

            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-text-secondary transition hover:border-sage"
            >
              Cancel
            </button>
          </div>

          {state.error && (
            <p className="mt-2 rounded-lg border border-mauve/40 bg-mauve/10 px-3 py-2 text-sm text-mauve">
              {state.error}
            </p>
          )}
        </form>
      ) : (
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-text-primary">{category.name}</p>

            <p className="mt-1 text-sm text-text-secondary">
              {category.groupName ?? "Uncategorized group"}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-text-secondary transition hover:border-sage hover:text-sage"
            >
              Rename
            </button>

            <DeleteButton
              action={deleteAction}
              confirmMessage={`Delete "${category.name}"? Transactions using this category will become uncategorized. Budget plan amounts for this category will be removed.`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
