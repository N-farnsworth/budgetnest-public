"use client";

import { useEffect, useState } from "react";

interface Account {
  accountId: string;
  name: string;
  institutionName: string | null;
  balanceCurrent: number | null;
  balanceAvailable: number | null;
  type: string;
  subtype: string | null;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatSubtype(type: string, subtype: string | null): string {
  if (subtype) return `${type} · ${subtype}`;
  return type;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-2">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-12 bg-[#faf8f5] rounded-lg animate-pulse"
        />
      ))}
    </div>
  );
}

export function AccountsTile({ profileId }: { profileId: string }) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchBalances() {
      try {
        const res = await fetch(`/api/plaid/${profileId}/balances`);
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setAccounts(data);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchBalances();
  }, [profileId]);

  return (
    <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
      <h2 className="text-xs uppercase tracking-wide text-stone-500 mb-3">
        Accounts
      </h2>
      {loading ? (
        <LoadingSkeleton />
      ) : error || accounts.length === 0 ? (
        <p className="text-sm text-stone-400">No connected accounts</p>
      ) : (
        <div className="space-y-2">
          {accounts.map((account) => {
            const balance = account.balanceCurrent ?? 0;
            const isDebt = account.type === "credit" || account.type === "loan";
            const displayBalance = isDebt ? -Math.abs(balance) : balance;
            return (
              <div
                key={account.accountId}
                className="flex items-center gap-3 p-2.5 bg-[#f4efe6] rounded-lg hover:bg-[#f0ebe0] transition-colors duration-150"
              >
                <div className="w-8 h-8 bg-[#f4efe6] rounded-lg flex items-center justify-center text-sm">
                  {account.institutionName
                    ? account.institutionName.charAt(0).toUpperCase()
                    : "🏦"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{account.name}</p>
                  <p className="text-xs text-stone-400">
                    {account.institutionName ?? formatSubtype(account.type, account.subtype)}
                  </p>
                </div>
                <span
                  className={`text-sm font-medium ${
                    displayBalance < 0 ? "text-[#8a6060]" : "text-[#8a956b]"
                  }`}
                >
                  {formatCurrency(displayBalance)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
