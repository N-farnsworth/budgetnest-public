"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type SyncButtonProps = {
  profileId: string;
  hasLinkedAccounts: boolean;
};

export function SyncButton({ profileId, hasLinkedAccounts }: SyncButtonProps) {
  const [status, setStatus] = useState<"idle" | "syncing" | "done" | "error">("idle");
  const [result, setResult] = useState<string | null>(null);
  const router = useRouter();

  if (!hasLinkedAccounts) return null;

  async function handleSync() {
    setStatus("syncing");
    setResult(null);

    const res = await fetch(`/api/plaid/${profileId}/sync`, {
      method: "POST",
    });

    if (res.ok) {
      const data = await res.json();
      setStatus("done");
      setResult(`+${data.added} added, ${data.modified} updated, ${data.removed} removed`);
      router.refresh();
    } else {
      setStatus("error");
      setResult("Sync failed. Please try again.");
    }
  }

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={handleSync}
        disabled={status === "syncing"}
        className="rounded-lg border border-emerald-500/40 px-4 py-2 text-sm font-medium text-emerald-300 transition hover:border-emerald-400 hover:bg-emerald-400/10 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {status === "syncing" ? "Syncing..." : "Sync Transactions"}
      </button>

      {result && (
        <p className={`text-sm ${status === "error" ? "text-rose-400" : "text-slate-400"}`}>
          {result}
        </p>
      )}
    </div>
  );
}
