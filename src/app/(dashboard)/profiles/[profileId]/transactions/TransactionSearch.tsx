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
      <div className="rounded-xl border border-border bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input
            type="text"
            placeholder="Search payee..."
            value={payee}
            onChange={(e) => setPayee(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applyFilters()}
            className="rounded-xl border border-border bg-white px-3 py-2 text-text-primary placeholder-text-tertiary outline-none focus:border-sage"
          />

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="rounded-xl border border-border bg-white px-3 py-2 text-text-primary outline-none focus:border-sage"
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
              className="rounded-xl border border-border bg-white px-3 py-2 text-text-primary outline-none focus:border-sage"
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
            className="rounded-xl border border-border bg-white px-3 py-2 text-text-primary outline-none focus:border-sage"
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
            className="rounded-xl border border-border bg-white px-3 py-2 text-text-primary outline-none focus:border-sage"
          />

          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="To date"
            className="rounded-xl border border-border bg-white px-3 py-2 text-text-primary outline-none focus:border-sage"
          />

          <div className="flex gap-2">
            <button
              onClick={applyFilters}
              className="flex-1 rounded-xl bg-sage px-4 py-2 text-sm font-medium text-white transition hover:bg-sage-light"
            >
              Search
            </button>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="rounded-xl border border-border px-4 py-2 text-sm text-text-secondary transition hover:border-sage hover:text-sage"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="text-sm text-text-secondary">
        {transactions.length === 100
          ? "Showing first 100 results — narrow your search for more"
          : `${transactions.length} transaction${transactions.length === 1 ? "" : "s"} found`}
      </p>

      {transactions.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-border">
          <div className="grid grid-cols-[7rem_minmax(0,1fr)_minmax(0,1fr)_7rem] gap-4 bg-surface-alt px-4 py-3 text-sm font-medium text-text-secondary">
            <p>Date</p>
            <p>Payee</p>
            <p>Category</p>
            <p className="text-right">Amount</p>
          </div>

          {transactions.map((txn) => (
            <div
              key={txn.id}
              className="grid grid-cols-[7rem_minmax(0,1fr)_minmax(0,1fr)_7rem] items-center gap-4 border-t border-border px-4 py-3"
            >
              <p className="text-sm text-text-secondary">{formatDate(txn.date)}</p>
              <div className="min-w-0">
                <p className="truncate font-medium text-text-primary">{txn.payee}</p>
                {txn.notes && (
                  <p className="truncate text-sm text-text-tertiary">{txn.notes}</p>
                )}
              </div>
              <p className="truncate text-sm text-text-secondary">
                {txn.category?.name ?? "Uncategorized"}
              </p>
              <p
                className={
                  txn.amountCents < 0
                    ? "text-right font-semibold text-mauve"
                    : "text-right font-semibold text-sage"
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
