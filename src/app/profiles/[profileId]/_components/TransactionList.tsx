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
};

export function TransactionList({ transactions }: TransactionListProps) {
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
          <div className="grid grid-cols-[1fr_1fr_auto] bg-slate-950 px-4 py-3 text-sm font-medium text-slate-400">
            <p>Payee</p>
            <p>Category</p>
            <p className="text-right">Amount</p>
          </div>

          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="grid grid-cols-[1fr_1fr_auto] gap-4 border-t border-slate-800 px-4 py-4"
            >
              <div>
                <p className="font-medium">{transaction.payee}</p>
                <p className="mt-1 text-sm text-slate-500">
                  {formatDate(transaction.date)}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-300">
                  {transaction.category?.name ?? "Uncategorized"}
                </p>

                {transaction.notes ? (
                  <p className="mt-1 text-sm text-slate-500">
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
            </div>
          ))}
        </div>
      )}
    </div>
  );
}