"use client";

import { useRouter, usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { formatCents } from "@/lib/money";
import { formatDate } from "@/lib/dates";

type Account = {
  accountId: string;
  name: string;
  officialName: string | null;
  type: string;
  subtype: string | null;
  institutionName: string | null;
};

type Category = { id: string; name: string };

type Transaction = {
  id: string;
  payee: string;
  date: Date | string;
  amountCents: number;
  category: { name: string } | null;
  source: string;
  notes: string | null;
};

type Filters = { [key: string]: string | undefined };

type Props = {
  profileId: string;
  categories: Category[];
  transactions: Transaction[];
  filters: Filters;
};

export function TransactionSearch({
  profileId,
  categories,
  transactions,
  filters,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const [payee, setPayee] = useState(filters.payee ?? "");
  const [categoryId, setCategoryId] = useState(filters.categoryId ?? "");
  const [accountId, setAccountId] = useState(filters.accountId ?? "");
  const [from, setFrom] = useState(filters.from ?? "");
  const [to, setTo] = useState(filters.to ?? "");
  const [type, setType] = useState(filters.type ?? "");
  const [accounts, setAccounts] = useState<Account[]>([]);

  useEffect(() => {
    fetch(`/api/plaid/${profileId}/balances`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: Account[]) => setAccounts(data))
      .catch(() => setAccounts([]));
  }, [profileId]);

  function applyFilters() {
    const params = new URLSearchParams();
    if (payee) params.set("payee", payee);
    if (categoryId) params.set("categoryId", categoryId);
    if (accountId) params.set("accountId", accountId);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    if (type) params.set("type", type);

    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function clearFilters() {
    setPayee("");
    setCategoryId("");
    setAccountId("");
    setFrom("");
    setTo("");
    setType("");
    router.push(pathname);
  }

  const hasFilters = payee || categoryId || accountId || from || to || type;

  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input
            type="text"
            placeholder="Search payee..."
            value={payee}
            onChange={(e) => setPayee(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white placeholder-slate-500 outline-none focus:border-emerald-400"
          />

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-emerald-400"
          >
            <option value="">All categories</option>
            <option value="uncategorized">Uncategorized</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          {accounts.length > 0 && (
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-emerald-400"
            >
              <option value="">All accounts</option>
              {accounts.map((acct) => (
                <option key={acct.accountId} value={acct.accountId}>
                  {acct.institutionName
                    ? `${acct.institutionName} - ${acct.name}`
                    : acct.name}
                </option>
              ))}
            </select>
          )}

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-emerald-400"
          >
            <option value="">All types</option>
            <option value="outflow">Outflows only</option>
            <option value="inflow">Inflows only</option>
          </select>

          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            placeholder="From date"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-emerald-400"
          />

          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="To date"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-emerald-400"
          />

          <div className="flex gap-2">
            <button
              onClick={applyFilters}
              className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-500"
            >
              Search
            </button>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-slate-500"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="text-sm text-slate-400">
        {transactions.length === 100
          ? "Showing first 100 results — narrow your search for more"
          : `${transactions.length} transaction${transactions.length === 1 ? "" : "s"} found`}
      </p>

      {transactions.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-800">
          <div className="grid grid-cols-[7rem_minmax(0,1fr)_minmax(0,1fr)_7rem] gap-4 bg-slate-950 px-4 py-3 text-sm font-medium text-slate-400">
            <p>Date</p>
            <p>Payee</p>
            <p>Category</p>
            <p className="text-right">Amount</p>
          </div>

          {transactions.map((txn) => (
            <div
              key={txn.id}
              className="grid grid-cols-[7rem_minmax(0,1fr)_minmax(0,1fr)_7rem] items-center gap-4 border-t border-slate-800 px-4 py-3"
            >
              <p className="text-sm text-slate-400">{formatDate(txn.date)}</p>
              <div className="min-w-0">
                <p className="truncate font-medium">{txn.payee}</p>
                {txn.notes && (
                  <p className="truncate text-sm text-slate-500">{txn.notes}</p>
                )}
              </div>
              <p className="truncate text-sm text-slate-300">
                {txn.category?.name ?? "Uncategorized"}
              </p>
              <p
                className={
                  txn.amountCents < 0
                    ? "text-right font-semibold text-rose-300"
                    : "text-right font-semibold text-emerald-300"
                }
              >
                {formatCents(txn.amountCents)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
