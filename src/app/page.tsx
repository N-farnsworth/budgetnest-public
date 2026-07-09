import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CreateProfileForm } from "./_components/CreateProfileForm";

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
    <main className="min-h-screen bg-cream">
      <section className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-12">
        <p className="text-sm font-medium uppercase tracking-widest text-sage">
          BudgetNest
        </p>

        <h1 className="mt-4 font-heading text-4xl text-navy tracking-tight sm:text-5xl">
          Who&apos;s budgeting?
        </h1>

        <p className="mt-4 text-lg text-text-secondary">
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
              className="rounded-2xl border border-border bg-white p-6 shadow-sm transition hover:border-sage hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sage text-lg font-bold text-white">
                {profile.name.charAt(0).toUpperCase()}
              </div>

              <h2 className="mt-4 text-2xl font-semibold text-navy">{profile.name}</h2>

              <p className="mt-2 text-sm text-text-secondary">
                Personal budget profile
              </p>
            </Link>
          ))}
        </div>

        <CreateProfileForm />
      </section>
    </main>
  );
}
