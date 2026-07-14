"use client";

import { useActionState, useEffect, useState } from "react";
import ModalShell from "./ModalShell";

interface AddTransactionModalProps {
  open: boolean;
  onClose: () => void;
  categories: Array<{ id: string; name: string }>;
  year: number;
  month: number;
  action: (prevState: any, formData: FormData) => Promise<any>;
}

export function AddTransactionModal({
  open,
  onClose,
  categories,
  year,
  month,
  action,
}: AddTransactionModalProps) {
  const [state, formAction] = useActionState(action, {
    success: false,
    error: undefined,
  });
  const [formKey, setFormKey] = useState(0);
  const [dollars, setDollars] = useState("");
  const [isExpense, setIsExpense] = useState(true);

  // Reset form on each open
  useEffect(() => {
    if (open) {
      setFormKey((k) => k + 1);
      setDollars("");
      setIsExpense(true);
    }
  }, [open]);

  // Close on success
  useEffect(() => {
    if (state.success) onClose();
  }, [state.success, onClose]);

  const amountCents = dollars
    ? Math.round(parseFloat(dollars) * 100)
    : 0;

  const inputClass =
    "rounded-lg border border-stone-200 px-3 py-2 w-full text-sm";

  return (
    <ModalShell open={open} onClose={onClose} title="Add Transaction">
      <form key={formKey} action={formAction} className="space-y-4">
        {/* Type toggle */}
        <div className="flex gap-1 p-1 bg-[#faf8f5] rounded-lg">
          <button
            type="button"
            onClick={() => setIsExpense(true)}
            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition ${
              isExpense
                ? "bg-white text-stone-900 shadow-sm"
                : "text-stone-500"
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => setIsExpense(false)}
            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition ${
              !isExpense
                ? "bg-white text-stone-900 shadow-sm"
                : "text-stone-500"
            }`}
          >
            Income
          </button>
        </div>

        {/* Payee */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">
            Payee
          </label>
          <input
            type="text"
            name="payee"
            required
            className={inputClass}
            placeholder="e.g. Grocery Store"
          />
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">
            Amount
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            required
            value={dollars}
            onChange={(e) => setDollars(e.target.value)}
            className={inputClass}
            placeholder="0.00"
          />
          <input type="hidden" name="amountCents" value={amountCents} />
          <input
            type="hidden"
            name="isExpense"
            value={isExpense ? "true" : "false"}
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">
            Date
          </label>
          <input
            type="date"
            name="date"
            required
            defaultValue={new Date().toISOString().split("T")[0]}
            className={inputClass}
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">
            Category
          </label>
          <select name="categoryId" className={inputClass}>
            <option value="">Uncategorized</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">
            Notes
          </label>
          <textarea
            name="notes"
            rows={2}
            className={inputClass}
            placeholder="Optional"
          />
        </div>

        {/* Hidden fields */}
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
          Add Transaction
        </button>
      </form>
    </ModalShell>
  );
}
