"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import ModalShell from "./ModalShell";

interface AddRecurringModalProps {
  open: boolean;
  onClose: () => void;
  categories: Array<{ id: string; name: string }>;
  year: number;
  month: number;
  action: (prevState: any, formData: FormData) => Promise<any>;
}

export default function AddRecurringModal({
  open,
  onClose,
  categories,
  year,
  month,
  action,
}: AddRecurringModalProps) {
  const [state, formAction, pending] = useActionState(action, null);
  const [type, setType] = useState<"expense" | "income">("expense");
  const [dollars, setDollars] = useState("");
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    if (state && !state.error) {
      onClose();
      setFormKey((k) => k + 1);
      setType("expense");
      setDollars("");
    }
  }, [state, onClose]);

  const cents = Math.round(parseFloat(dollars || "0") * 100);

  return (
    <ModalShell open={open} onClose={onClose} title="Add Recurring">
      <form action={formAction} key={formKey} className="space-y-4">
        <input type="hidden" name="_year" value={year} />
        <input type="hidden" name="_month" value={month} />
        <input type="hidden" name="_modal" value={1} />
        <input type="hidden" name="type" value={type} />
        <input type="hidden" name="amountCents" value={cents} />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Payee
          </label>
          <input
            type="text"
            name="payee"
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            required
            value={dollars}
            onChange={(e) => setDollars(e.target.value)}
            placeholder="0.00"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Type
          </label>
          <div className="flex gap-1 rounded-lg bg-gray-100 p-1">
            <button
              type="button"
              onClick={() => setType("expense")}
              className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition ${
                type === "expense"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500"
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType("income")}
              className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition ${
                type === "income"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500"
              }`}
            >
              Income
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Day of Month
          </label>
          <input
            type="number"
            name="dayOfMonth"
            min={1}
            max={31}
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            name="categoryId"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">None</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notes
          </label>
          <textarea
            name="notes"
            rows={2}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
          />
        </div>

        {state?.error && (
          <p className="text-sm text-red-600">{state.error}</p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 transition disabled:opacity-50"
        >
          {pending ? "Adding..." : "Add Recurring"}
        </button>
      </form>
    </ModalShell>
  );
}
