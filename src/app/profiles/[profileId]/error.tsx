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
    <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
      <div className="max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
        <h2 className="text-2xl font-bold">Something went wrong</h2>

        <p className="mt-4 text-slate-300">
          {error.message || "An unexpected error occurred."}
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={reset}
            className="rounded-lg bg-emerald-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-300"
          >
            Try again
          </button>

          <Link
            href="/"
            className="rounded-lg border border-slate-700 px-5 py-3 font-semibold transition hover:border-emerald-400"
          >
            Back to profiles
          </Link>
        </div>
      </div>
    </main>
  );
}
