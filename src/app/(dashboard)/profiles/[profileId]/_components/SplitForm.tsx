"use client";

import { useState, useActionState } from "react";
import { formatCents, parseDollarAmountToCents } from "@/lib/money";
import { ActionResult } from "@/lib/action-result";

type CategoryOption = {
  id: string;
  name: string;
};

type SplitLine = {
  categoryId: string;
  amount: string;
};

type SplitFormProps = {
  transactionAmountCents: number;
  categories: CategoryOption[];
  existingSplitLines: { categoryId: string; amountCents: number }[];
  action: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
  onCancel: () => void;
  onSuccess: () => void;
};

const initialState: ActionResult = { success: true };

export function SplitForm({
  transactionAmountCents,
  categories,
  existingSplitLines,
  action,
  onCancel,
  onSuccess,
}: SplitFormProps) {
  const absTotal = Math.abs(transactionAmountCents);

  const initialLines: SplitLine[] =
    existingSplitLines.length >= 2
      ? existingSplitLines.map((sl) => ({
          categoryId: sl.categoryId,
          amount: (sl.amountCents / 100).toFixed(2),
        }))
      : [
          { categoryId: categories[0]?.id ?? "", amount: "" },
          { categoryId: categories[1]?.id ?? categories[0]?.id ?? "", amount: "" },
        ];

  const [lines, setLines] = useState<SplitLine[]>(initialLines);

  const [state, formAction, isPending] = useActionState(
    async (prevState: ActionResult, formData: FormData) => {
      const result = await action(prevState, formData);
      if (result.success) {
        onSuccess();
      }
      return result;
    },
    initialState,
  );

  function addLine() {
    setLines([...lines, { categoryId: categories[0]?.id ?? "", amount: "" }]);
  }

  function removeLine(index: number) {
    if (lines.length <= 2) return;
    setLines(lines.filter((_, i) => i !== index));
  }

  function updateLine(index: number, field: keyof SplitLine, value: string) {
    const updated = [...lines];
    updated[index] = { ...updated[index], [field]: value };
    setLines(updated);
  }

  // Calculate current sum for validation display
  let currentSumCents = 0;
  for (const line of lines) {
    if (line.amount.trim()) {
      try {
        currentSumCents += parseDollarAmountToCents(line.amount);
      } catch {
        // ignore invalid input for live display
      }
    }
  }

  const remainingCents = absTotal - currentSumCents;

  function handleSubmit(formData: FormData) {
    // Build the lines JSON from current state
    const parsedLines: { categoryId: string; amountCents: number }[] = [];
    for (const line of lines) {
      try {
        const cents = parseDollarAmountToCents(line.amount);
        parsedLines.push({ categoryId: line.categoryId, amountCents: cents });
      } catch {
        // Will be caught by server validation
        parsedLines.push({ categoryId: line.categoryId, amountCents: 0 });
      }
    }
    formData.set("lines", JSON.stringify(parsedLines));
    formAction(formData);
  }

  return (
    <div className="border-t border-border px-4 py-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary">
          Split Transaction
        </h3>
        <p className="text-sm text-text-secondary">
          Total: {formatCents(absTotal)}
        </p>
      </div>

      <form action={handleSubmit} className="space-y-3">
        {lines.map((line, index) => (
          <div key={index} className="flex items-center gap-2">
            <select
              value={line.categoryId}
              onChange={(e) => updateLine(index, "categoryId", e.target.value)}
              className="flex-1 rounded-xl border border-border bg-white px-3 py-2 text-sm text-text-primary outline-none transition focus:border-sage"
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <input
              value={line.amount}
              onChange={(e) => updateLine(index, "amount", e.target.value)}
              inputMode="decimal"
              placeholder="0.00"
              className="w-28 rounded-xl border border-border bg-white px-3 py-2 text-sm text-text-primary outline-none transition placeholder:text-text-tertiary focus:border-sage"
            />

            {lines.length > 2 && (
              <button
                type="button"
                onClick={() => removeLine(index)}
                className="rounded-lg border border-border px-2 py-2 text-sm text-mauve transition hover:border-mauve"
              >
                X
              </button>
            )}
          </div>
        ))}

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={addLine}
            className="rounded-lg border border-border px-3 py-1.5 text-sm text-text-secondary transition hover:border-sage hover:text-sage"
          >
            + Add line
          </button>

          <p
            className={`text-sm ${remainingCents === 0 ? "text-sage" : "text-tan"}`}
          >
            {remainingCents === 0
              ? "Balanced"
              : remainingCents > 0
                ? `${formatCents(remainingCents)} remaining`
                : `${formatCents(Math.abs(remainingCents))} over`}
          </p>
        </div>

        {state.error && (
          <p className="rounded-xl border border-mauve/40 bg-mauve/10 px-3 py-2 text-sm text-mauve">
            {state.error}
          </p>
        )}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-xl bg-sage px-4 py-2 text-sm font-semibold text-white transition hover:bg-sage-light disabled:opacity-50"
          >
            {isPending ? "Saving..." : "Save Split"}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-secondary transition hover:border-sage"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
