"use client";

import { useCallback, useEffect, useState } from "react";
import { usePlaidLink } from "react-plaid-link";

type PlaidLinkButtonProps = {
  profileId: string;
};

export function PlaidLinkButton({ profileId }: PlaidLinkButtonProps) {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "linking" | "success" | "error">("idle");

  useEffect(() => {
    async function fetchLinkToken() {
      const res = await fetch(`/api/plaid/${profileId}/link-token`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.link_token) {
        setLinkToken(data.link_token);
      }
    }
    fetchLinkToken();
  }, [profileId]);

  const onSuccess = useCallback(
    async (publicToken: string, metadata: any) => {
      setStatus("linking");
      const res = await fetch(`/api/plaid/${profileId}/exchange-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          public_token: publicToken,
          institution: metadata.institution,
        }),
      });

      if (res.ok) {
        setStatus("success");
      } else {
        setStatus("error");
      }
    },
    [profileId]
  );

  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess,
  });

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => open()}
        disabled={!ready || status === "linking"}
        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {status === "linking"
          ? "Connecting..."
          : status === "success"
            ? "Bank Connected"
            : "Connect Bank Account"}
      </button>

      {status === "error" && (
        <p className="text-sm text-rose-400">
          Connection failed. Please try again.
        </p>
      )}
    </div>
  );
}
