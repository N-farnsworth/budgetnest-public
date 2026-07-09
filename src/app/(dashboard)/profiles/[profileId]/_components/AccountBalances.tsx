"use client";

import { useEffect, useState } from "react";
import { formatCents } from "@/lib/money";

type Account = {
  accountId: string;
  name: string;
  officialName: string | null;
  type: string;
  subtype: string | null;
  balanceCurrent: number | null;
  balanceAvailable: number | null;
  institutionName: string | null;
};

export function AccountBalances({ profileId }: { profileId: string }) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBalances() {
      try {
        const res = await fetch(`/api/plaid/${profileId}/balances`);
        if (!res.ok) {
          setError("Failed to load balances");
          return;
        }
        const data: Account[] = await res.json();
        setAccounts(data);
      } catch {
        setError("Failed to load balances");
      } finally {
        setLoading(false);
      }
    }
    fetchBalances();
  }, [profileId]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
        <h2 className="font-heading text-lg text-navy">Account Balances</h2>
        <p className="mt-4 text-sm text-text-tertiary">Loading balances...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
        <h2 className="font-heading text-lg text-navy">Account Balances</h2>
        <p className="mt-4 text-sm text-mauve">{error}</p>
      </div>
    );
  }

  if (accounts.length === 0) {
    return null;
  }

  const totalCents = accounts.reduce((sum, account) => {
    if (account.balanceCurrent !== null) {
      return sum + Math.round(account.balanceCurrent * 100);
    }
    return sum;
  }, 0);

  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h2 className="font-heading text-lg text-navy">Account Balances</h2>
      <div className="mt-4 mb-4 flex items-center justify-between rounded-xl border border-border bg-surface-alt px-4 py-4">
        <p className="text-base font-semibold text-text-primary">Net Worth</p>
        <p
          className={`text-2xl font-bold text-navy`}
        >
          {formatCents(totalCents)}
        </p>
      </div>
      <div className="space-y-3">
        {accounts.map((account) => {
          const balanceCents =
            account.balanceCurrent !== null
              ? Math.round(account.balanceCurrent * 100)
              : null;
          const isPositive = balanceCents !== null && balanceCents >= 0;

          return (
            <div
              key={account.accountId}
              className="flex items-center justify-between rounded-xl border border-border px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium text-text-primary">
                  {account.name}
                </p>
                <p className="text-xs text-text-secondary">
                  {account.institutionName && `${account.institutionName} · `}
                  {account.type}
                  {account.subtype && ` · ${account.subtype}`}
                </p>
              </div>
              <div className="text-right">
                {balanceCents !== null ? (
                  <p
                    className={`text-sm font-semibold ${
                      isPositive ? "text-sage" : "text-mauve"
                    }`}
                  >
                    {formatCents(balanceCents)}
                  </p>
                ) : (
                  <p className="text-sm text-text-tertiary">--</p>
                )}
                {account.balanceAvailable !== null && (
                  <p className="text-xs text-text-secondary">
                    {formatCents(Math.round(account.balanceAvailable * 100))} available
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
