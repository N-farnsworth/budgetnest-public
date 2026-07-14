"use client";

import { useEffect, useState } from "react";

interface Account {
  id: string;
  name: string;
  institution?: string;
  balance: number;
  updatedAt: string;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function timeAgo(dateString: string): string {
  const diff = Date.now() - new Date(dateString).getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 1) return "Updated just now";
  return `Updated ${hours}h ago`;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-2">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-12 bg-stone-100 rounded-lg animate-pulse"
        />
      ))}
    </div>
  );
}

export default function AccountsTile({ profileId }: { profileId: string }) {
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
    <div className="rounded-2xl border border-stone-200 bg-white shadow-sm p-5">
      <h2 className="text-xs uppercase tracking-wide text-stone-500 mb-3">
        Accounts
      </h2>
      {loading ? (
        <LoadingSkeleton />
      ) : error || accounts.length === 0 ? (
        <p className="text-sm text-stone-400">No connected accounts</p>
      ) : (
        <div className="space-y-2">
          {accounts.map((account) => (
            <div
              key={account.id}
              className="flex items-center gap-3 p-2.5 bg-stone-50 rounded-lg"
            >
              <div className="w-8 h-8 bg-[#e8f0e8] rounded-lg flex items-center justify-center text-sm">
                {account.institution
                  ? account.institution.charAt(0).toUpperCase()
                  : "🏦"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{account.name}</p>
                <p className="text-xs text-stone-400">
                  {timeAgo(account.updatedAt)}
                </p>
              </div>
              <span
                className={
                  account.balance < 0 ? "text-red-500" : "text-[#2d5a3a]"
                }
              >
                {formatCurrency(account.balance)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
