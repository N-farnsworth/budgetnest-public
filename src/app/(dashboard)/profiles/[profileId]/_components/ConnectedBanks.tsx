"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type ConnectedBanksProps = {
  profileId: string;
  plaidItems: { id: string; institutionName: string | null }[];
};

export function ConnectedBanks({ profileId, plaidItems }: ConnectedBanksProps) {
  if (plaidItems.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {plaidItems.map((item) => (
        <BankPill key={item.id} profileId={profileId} item={item} />
      ))}
    </div>
  );
}

function BankPill({
  profileId,
  item,
}: {
  profileId: string;
  item: { id: string; institutionName: string | null };
}) {
  const [disconnecting, setDisconnecting] = useState(false);
  const router = useRouter();

  async function handleDisconnect() {
    if (!window.confirm(`Disconnect ${item.institutionName ?? "this account"}? Imported transactions will remain.`)) {
      return;
    }

    setDisconnecting(true);
    const res = await fetch(`/api/plaid/${profileId}/disconnect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plaidItemId: item.id }),
    });

    if (res.ok) {
      router.refresh();
    } else {
      setDisconnecting(false);
    }
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-sage/30 bg-sage/10 px-3 py-1 text-sm text-sage">
      <span className="h-1.5 w-1.5 rounded-full bg-sage" />
      {item.institutionName ?? "Connected account"}
      <button
        type="button"
        onClick={handleDisconnect}
        disabled={disconnecting}
        className="ml-1 text-mauve transition hover:text-mauve-light disabled:opacity-50"
        title="Disconnect"
      >
        &times;
      </button>
    </span>
  );
}
