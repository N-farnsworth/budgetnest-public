"use client";

import { useActionState, useEffect, useState } from "react";
import ModalShell from "./ModalShell";

interface AddCategoryModalProps {
  open: boolean;
  onClose: () => void;
  existingGroups: string[];
  year: number;
  month: number;
  action: (prevState: any, formData: FormData) => Promise<any>;
}

export function AddCategoryModal({
  open,
  onClose,
  existingGroups,
  year,
  month,
  action,
}: AddCategoryModalProps) {
  const [state, formAction] = useActionState(action, {
    success: false,
    error: undefined,
  });
  const [formKey, setFormKey] = useState(0);
  const [useNewGroup, setUseNewGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("");

  // Reset form on each open
  useEffect(() => {
    if (open) {
      setFormKey((k) => k + 1);
      setUseNewGroup(false);
      setNewGroupName("");
      setSelectedGroup(existingGroups[0] ?? "");
    }
  }, [open, existingGroups]);

  // Close on success
  useEffect(() => {
    if (state.success) onClose();
  }, [state.success, onClose]);

  const inputClass =
    "rounded-lg border border-stone-200 px-3 py-2 w-full text-sm";

  const groupName = useNewGroup ? newGroupName : selectedGroup;

  return (
    <ModalShell open={open} onClose={onClose} title="Add Category">
      <form key={formKey} action={formAction} className="space-y-4">
        {/* Category name */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">
            Name
          </label>
          <input
            type="text"
            name="name"
            required
            className={inputClass}
            placeholder="Category name"
          />
        </div>

        {/* Group toggle */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">
            Group
          </label>
          <div className="flex gap-1 p-1 bg-[#faf8f5] rounded-lg mb-2">
            <button
              type="button"
              onClick={() => setUseNewGroup(false)}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition ${
                !useNewGroup
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-500"
              }`}
            >
              Existing group
            </button>
            <button
              type="button"
              onClick={() => setUseNewGroup(true)}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition ${
                useNewGroup
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-500"
              }`}
            >
              New group
            </button>
          </div>

          {useNewGroup ? (
            <input
              type="text"
              required
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              className={inputClass}
              placeholder="New group name"
            />
          ) : (
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className={inputClass}
            >
              {existingGroups.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Hidden fields */}
        <input type="hidden" name="groupName" value={groupName} />
        <input type="hidden" name="_year" value={year} />
        <input type="hidden" name="_month" value={month} />
        <input type="hidden" name="_modal" value="1" />

        {/* Error */}
        {state.error && (
          <p className="text-[#8a6060] text-sm">{state.error}</p>
        )}

        {/* Submit */}
        <button
          type="submit"
          className="w-full bg-[#8a956b] text-white rounded-lg py-2.5 font-medium hover:bg-[#6b7a4b] transition"
        >
          Add Category
        </button>
      </form>
    </ModalShell>
  );
}
