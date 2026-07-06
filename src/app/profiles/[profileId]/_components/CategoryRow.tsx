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
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
      {editing ? (
        <form action={formAction}>
          <div className="flex items-center gap-2">
            <input
              name="name"
              required
              maxLength={40}
              defaultValue={category.name}
              autoFocus
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-white outline-none transition focus:border-emerald-400"
            />

            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-emerald-400 px-3 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-50"
            >
              {isPending ? "..." : "Save"}
            </button>

            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-500"
            >
              Cancel
            </button>
          </div>

          {state.error && (
            <p className="mt-2 rounded-lg border border-rose-400/40 bg-rose-400/10 px-3 py-2 text-sm text-rose-300">
              {state.error}
            </p>
          )}
        </form>
      ) : (
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">{category.name}</p>

            <p className="mt-1 text-sm text-slate-500">
              {category.groupName ?? "Uncategorized group"}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-emerald-400 hover:text-emerald-300"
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
