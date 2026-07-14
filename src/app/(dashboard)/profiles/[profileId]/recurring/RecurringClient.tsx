"use client";

import { useState } from "react";
import { RecurringList } from "../_components/RecurringList";
import { RecurringForm } from "../_components/RecurringForm";
import { ActionResult } from "@/lib/action-result";

type RecurringItem = {
  id: string;
  payee: string;
  amountCents: number;
  dayOfMonth: number;
  generatedCount: number;
  category: { name: string } | null;
};

type CategoryOption = {
  id: string;
  name: string;
};

type RecurringClientProps = {
  items: RecurringItem[];
  categories: CategoryOption[];
  year: number;
  month: number;
  createAction: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
  deleteAction: (recurringId: string, deleteGenerated: boolean) => void | Promise<void>;
};

export function RecurringClient({
  items,
  categories,
  year,
  month,
  createAction,
  deleteAction,
}: RecurringClientProps) {
  const [showModal, setShowModal] = useState(false);

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Recurring Transactions</h1>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="rounded-xl bg-sage px-5 py-3 font-semibold text-white transition hover:bg-sage-light"
        >
          Add Recurring
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute right-4 top-4 text-text-tertiary transition hover:text-text-primary"
            >
              Close
            </button>
            <RecurringForm
              categories={categories}
              year={year}
              month={month}
              action={createAction}
            />
          </div>
        </div>
      )}

      <RecurringList items={items} deleteAction={deleteAction} />
    </section>
  );
}
