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
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="text-xl font-semibold">Transactions</h2>

      {transactions.length === 0 ? (
        <p className="mt-4 text-sm text-slate-400">
          No transactions yet. Add your first transaction to start tracking this
          budget.
        </p>
      ) : (
        <div className="mt-5 overflow-hidden rounded-xl border border-slate-800">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem_auto] gap-4 bg-slate-950 px-4 py-3 text-sm font-medium text-slate-400">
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
