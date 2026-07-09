"use client";

import { useState } from "react";
import { useActionState } from "react";
import { ActionResult } from "@/lib/action-result";

type CategoryFormProps = {
  year: number;
  month: number;
  existingGroups: string[];
  action: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
};

const initialState: ActionResult = { success: true };

export function CategoryForm({ year, month, existingGroups, action }: CategoryFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);
  const [groupSelection, setGroupSelection] = useState("");

  return (
    <form
      action={formAction}
      className="rounded-2xl border border-border bg-white p-6 shadow-sm"
    >
      <h2 className="text-xl font-semibold text-text-primary">Add category</h2>

      <p className="mt-2 text-sm text-text-secondary">
        Create a budget bucket for this profile.
      </p>

      {state.error && (
        <p className="mt-3 rounded-lg border border-mauve/40 bg-mauve/10 px-4 py-2 text-sm text-mauve">
          {state.error}
        </p>
      )}

      <input type="hidden" name="_year" value={year} />
      <input type="hidden" name="_month" value={month} />

      <div className="mt-5 space-y-3">
        <input
          name="name"
          required
          maxLength={40}
          placeholder="Category name"
          className="w-full rounded-xl border border-border bg-white px-4 py-3 text-text-primary outline-none transition placeholder:text-text-tertiary focus:border-sage"
        />

        <select
          value={groupSelection}
          onChange={(e) => setGroupSelection(e.target.value)}
          className="w-full rounded-xl border border-border bg-white px-4 py-3 text-text-primary outline-none transition focus:border-sage"
        >
          <option value="">No group</option>
          {existingGroups.map((group) => (
            <option key={group} value={group}>
              {group}
            </option>
          ))}
          <option value="__new__">+ New group...</option>
        </select>

        {groupSelection === "__new__" ? (
          <input
            name="groupName"
            placeholder="New group name"
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-text-primary outline-none transition placeholder:text-text-tertiary focus:border-sage"
          />
        ) : (
          <input type="hidden" name="groupName" value={groupSelection} />
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl bg-sage px-5 py-3 font-semibold text-white transition hover:bg-sage-light disabled:opacity-50"
        >
          {isPending ? "Adding..." : "Add Category"}
        </button>
      </div>
    </form>
  );
}
