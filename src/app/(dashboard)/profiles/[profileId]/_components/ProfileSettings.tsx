"use client";

import { useState } from "react";
import { useActionState } from "react";
import { ActionResult } from "@/lib/action-result";

type ProfileSettingsProps = {
  profileName: string;
  renameAction: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
  deleteAction: () => void | Promise<void>;
};

const initialState: ActionResult = { success: true };

export function ProfileSettings({
  profileName,
  renameAction,
  deleteAction,
}: ProfileSettingsProps) {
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
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="text-xl font-semibold text-text-primary">Profile Settings</h2>

      <div className="mt-5">
        <p className="text-sm text-text-secondary">Profile name</p>

        {editing ? (
          <form action={formAction} className="mt-2">
            <div className="flex items-center gap-2">
              <input
                name="name"
                required
                maxLength={40}
                defaultValue={profileName}
                autoFocus
                className="min-w-0 flex-1 rounded-xl border border-border bg-white px-3 py-2 text-text-primary outline-none transition focus:border-sage"
              />

              <button
                type="submit"
                disabled={isPending}
                className="rounded-xl bg-sage px-4 py-2 text-sm font-semibold text-white transition hover:bg-sage-light disabled:opacity-50"
              >
                {isPending ? "..." : "Save"}
              </button>

              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-text-secondary transition hover:border-sage hover:text-sage"
              >
                Cancel
              </button>
            </div>

            {state.error && (
              <p className="mt-2 rounded-xl border border-mauve/40 bg-mauve/10 px-3 py-2 text-sm text-mauve">
                {state.error}
              </p>
            )}
          </form>
        ) : (
          <div className="mt-2 flex items-center justify-between">
            <p className="text-lg font-medium text-text-primary">{profileName}</p>

            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-xl border border-border px-3 py-2 text-sm font-medium text-text-secondary transition hover:border-sage hover:text-sage"
            >
              Rename
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 border-t border-border pt-6">
        <p className="text-sm text-text-secondary">Danger zone</p>

        <div className="mt-3 flex items-center justify-between rounded-xl border border-mauve/30 bg-mauve/5 p-4">
          <div>
            <p className="font-medium text-mauve">Delete this profile</p>
            <p className="mt-1 text-sm text-text-secondary">
              All transactions, categories, and budget plans will be permanently deleted.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  `Delete "${profileName}" and ALL its data? This includes all transactions, categories, and budget plans. This cannot be undone.`,
                )
              ) {
                deleteAction();
              }
            }}
            className="rounded-xl border border-mauve bg-mauve/10 px-4 py-2 text-sm font-semibold text-mauve transition hover:bg-mauve/20"
          >
            Delete Profile
          </button>
        </div>
      </div>
    </div>
  );
}
