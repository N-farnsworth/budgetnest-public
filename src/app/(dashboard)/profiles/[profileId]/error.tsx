"use client";

import Link from "next/link";

export default function ProfileError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream text-text-primary">
      <div className="max-w-md rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
        <h2 className="text-2xl font-bold text-text-primary">Something went wrong</h2>

        <p className="mt-4 text-text-secondary">
          {error.message || "An unexpected error occurred."}
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={reset}
            className="rounded-xl bg-sage px-5 py-3 font-semibold text-white transition hover:bg-sage-light"
          >
            Try again
          </button>

          <Link
            href="/"
            className="rounded-xl border border-border px-5 py-3 font-semibold text-text-secondary transition hover:border-sage hover:text-sage"
          >
            Back to profiles
          </Link>
        </div>
      </div>
    </main>
  );
}
