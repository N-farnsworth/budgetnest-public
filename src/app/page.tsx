import Link from "next/link";
import { createProfile } from "./actions";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const household = await prisma.household.findUnique({
    where: {
      id: "default-household",
    },
    include: {
      profiles: {
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  });

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-12">
        <p className="text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">
          BudgetNest
        </p>

        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          Who&apos;s budgeting?
        </h1>

        <p className="mt-4 text-lg text-slate-300">
          {household
            ? `${household.name} has ${household.profiles.length} budget profile${
                household.profiles.length === 1 ? "" : "s"
              }.`
            : "No household found yet."}
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {household?.profiles.map((profile) => (
            <Link
              key={profile.id}
              href={`/profiles/${profile.id}`}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg transition hover:border-emerald-400 hover:bg-slate-800"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400 text-lg font-bold text-slate-950">
                {profile.name.charAt(0).toUpperCase()}
              </div>

              <h2 className="mt-4 text-2xl font-semibold">{profile.name}</h2>

              <p className="mt-2 text-sm text-slate-400">
                Personal budget profile
              </p>
            </Link>
          ))}
        </div>

        <form
          action={createProfile}
          className="mt-10 rounded-2xl border border-slate-800 bg-slate-900 p-6"
        >
          <h2 className="text-xl font-semibold">Add a profile</h2>

          <p className="mt-2 text-sm text-slate-400">
            Each profile gets its own private budget space.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <input
              name="name"
              required
              maxLength={40}
              placeholder="Profile name"
              className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
            />

            <button
              type="submit"
              className="rounded-lg bg-emerald-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-300"
            >
              Add Profile
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
