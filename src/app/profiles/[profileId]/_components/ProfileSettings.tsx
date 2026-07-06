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
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="text-xl font-semibold">Profile Settings</h2>

      <div className="mt-5">
        <p className="text-sm text-slate-400">Profile name</p>

        {editing ? (
          <form action={formAction} className="mt-2">
            <div className="flex items-center gap-2">
              <input
                name="name"
                required
                maxLength={40}
                defaultValue={profileName}
                autoFocus
                className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none transition focus:border-emerald-400"
              />

              <button
                type="submit"
                disabled={isPending}
                className="rounded-lg bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-50"
              >
                {isPending ? "..." : "Save"}
              </button>

              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-500"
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
          <div className="mt-2 flex items-center justify-between">
            <p className="text-lg font-medium">{profileName}</p>

            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-emerald-400 hover:text-emerald-300"
            >
              Rename
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 border-t border-slate-800 pt-6">
        <p className="text-sm text-slate-400">Danger zone</p>

        <div className="mt-3 flex items-center justify-between rounded-xl border border-rose-400/30 bg-rose-400/5 p-4">
          <div>
            <p className="font-medium text-rose-300">Delete this profile</p>
            <p className="mt-1 text-sm text-slate-400">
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
            className="rounded-lg border border-rose-400 bg-rose-400/10 px-4 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-400/20"
          >
            Delete Profile
          </button>
        </div>
      </div>
    </div>
  );
}
