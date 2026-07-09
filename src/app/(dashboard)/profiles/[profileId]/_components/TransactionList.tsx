import { ActionResult } from "@/lib/action-result";
import { TransactionRow } from "./TransactionRow";

type CategoryOption = {
  id: string;
  name: string;
};

type TransactionListItem = {
  id: string;
  payee: string;
  date: Date;
  notes: string | null;
  amountCents: number;
  categoryId: string | null;
  category: {
    name: string;
  } | null;
  pending: boolean;
  isTransfer: boolean;
  assignedBudgetYear: number | null;
  assignedBudgetMonth: number | null;
  splitLines?: {
    categoryId: string;
    amountCents: number;
    category: { name: string };
  }[];
};

type TransactionListProps = {
  transactions: TransactionListItem[];
  categories: CategoryOption[];
  editAction: (
    transactionId: string,
    prevState: ActionResult,
    formData: FormData,
  ) => Promise<ActionResult>;
  deleteAction: (transactionId: string) => void | Promise<void>;
  splitAction?: (
    transactionId: string,
    prevState: ActionResult,
    formData: FormData,
  ) => Promise<ActionResult>;
  unsplitAction?: (transactionId: string) => void | Promise<void>;
};

export function TransactionList({
  transactions,
  categories,
  editAction,
  deleteAction,
  splitAction,
  unsplitAction,
}: TransactionListProps) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="font-heading text-xl font-semibold text-text-primary">Transactions</h2>

      {transactions.length === 0 ? (
        <p className="mt-4 text-sm text-text-secondary">
          No transactions yet. Add your first transaction to start tracking this
          budget.
        </p>
      ) : (
        <div className="mt-5 overflow-hidden rounded-xl border border-border">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem_auto] gap-4 rounded-t-xl bg-surface-alt px-4 py-3 text-sm font-medium text-text-secondary">
            <p>Payee</p>
            <p>Category</p>
            <p className="text-right">Amount</p>
            <p className="text-right">Actions</p>
          </div>

          {transactions.map((transaction) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              categories={categories}
              editAction={editAction.bind(null, transaction.id)}
              deleteAction={deleteAction.bind(null, transaction.id)}
              splitAction={splitAction?.bind(null, transaction.id)}
              unsplitAction={unsplitAction?.bind(null, transaction.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
