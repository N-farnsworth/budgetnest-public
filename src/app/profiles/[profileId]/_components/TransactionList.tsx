import { formatDate } from "@/lib/dates";
import { formatCents } from "@/lib/money";

type TransactionListItem = {
  id: string;
  payee: string;
  date: Date;
  notes: string | null;
  amountCents: number;
  category: {
    name: string;
  } | null;
};

type TransactionListProps = {
  transactions: TransactionListItem[];
  deleteAction: (transactionId: string) => void | Promise<void>;
};

export function TransactionList({
  transactions,
  deleteAction,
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
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem_5rem] gap-4 bg-slate-950 px-4 py-3 text-sm font-medium text-slate-400">
            <p>Payee</p>
            <p>Category</p>
            <p className="text-right">Amount</p>
            <p className="text-right">Actions</p>
          </div>

          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem_5rem] items-center gap-4 border-t border-slate-800 px-4 py-4"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{transaction.payee}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {formatDate(transaction.date)}
                </p>
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm text-slate-300">
                  {transaction.category?.name ?? "Uncategorized"}
                </p>

                {transaction.notes ? (
                  <p className="mt-1 truncate text-sm text-slate-500">
                    {transaction.notes}
                  </p>
                ) : null}
              </div>

              <p
                className={
                  transaction.amountCents < 0
                    ? "text-right font-semibold text-rose-300"
                    : "text-right font-semibold text-emerald-300"
                }
              >
                {formatCents(transaction.amountCents)}
              </p>

              <form action={deleteAction.bind(null, transaction.id)}>
                <button
                  type="submit"
                  className="rounded-lg border border-rose-400/40 px-3 py-2 text-sm font-medium text-rose-300 transition hover:border-rose-300 hover:bg-rose-400/10"
                >
                  Delete
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}