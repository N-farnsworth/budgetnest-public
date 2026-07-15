"use client";

import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "motion/react";
import { formatCents } from "@/lib/money";
import { quickCategorize } from "./actions";

type Transaction = {
  id: string;
  payee: string;
  amountCents: number;
  date: string | Date;
};

type Category = {
  id: string;
  name: string;
};

type QuickCategorizeProps = {
  transactions: Transaction[];
  categories: Category[];
  profileId: string;
};

export function QuickCategorize({ transactions, categories, profileId }: QuickCategorizeProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const remaining = transactions.filter((t) => !dismissed.has(t.id));

  function handleCategorize(transactionId: string, categoryId: string) {
    setPendingId(transactionId);
    startTransition(async () => {
      const result = await quickCategorize(profileId, transactionId, categoryId);
      if (result.success) {
        setDismissed((prev) => new Set(prev).add(transactionId));
      }
      setPendingId(null);
    });
  }

  function handleSkip(transactionId: string) {
    setDismissed((prev) => new Set(prev).add(transactionId));
  }

  if (remaining.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-white p-8 text-center shadow-sm">
        <p className="text-text-secondary">All done! No more uncategorized transactions.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-white shadow-sm">
      <div className="border-b border-border px-4 py-3">
        <p className="text-sm font-medium text-text-secondary">
          {remaining.length} uncategorized
        </p>
      </div>

      <AnimatePresence mode="popLayout">
        {remaining.map((txn) => (
          <motion.div
            key={txn.id}
            layout
            initial={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0, overflow: "hidden" }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="border-t border-border first:border-t-0"
          >
            <div className="px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <span className="font-medium text-text-primary">{txn.payee}</span>
                  <span
                    className={`ml-3 font-semibold ${
                      txn.amountCents < 0 ? "text-mauve" : "text-sage"
                    }`}
                  >
                    {formatCents(txn.amountCents)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleSkip(txn.id)}
                  className="ml-3 rounded-lg px-3 py-1 text-xs text-text-tertiary transition hover:bg-gray-100 hover:text-text-secondary"
                >
                  Skip
                </button>
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    disabled={isPending && pendingId === txn.id}
                    onClick={() => handleCategorize(txn.id, cat.id)}
                    className="rounded-full border border-border px-3 py-1 text-xs font-medium text-text-secondary transition hover:border-sage hover:bg-sage/10 hover:text-sage disabled:opacity-50"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
