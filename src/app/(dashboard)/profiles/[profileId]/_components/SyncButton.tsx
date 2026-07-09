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
        className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-text-secondary transition hover:border-sage hover:text-sage disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {status === "syncing" ? "Syncing..." : "Sync Transactions"}
      </button>

      {result && (
        <p className={`text-sm ${status === "error" ? "text-mauve" : "text-text-secondary"}`}>
          {result}
        </p>
      )}
    </div>
  );
}
