import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type ProfilePageProps = {
  params: Promise<{
    profileId: string;
  }>;
};

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { profileId } = await params;

  const profile = await prisma.profile.findUnique({
    where: {
      id: profileId,
    },
    include: {
      household: true,
    },
  });

  if (!profile) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto max-w-5xl px-6 py-10">
        <Link href="/" className="text-sm text-emerald-400 hover:text-emerald-300">
          ← Back to profiles
        </Link>

        <div className="mt-10 rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">
            {profile.household.name}
          </p>

          <h1 className="mt-4 text-4xl font-bold tracking-tight">
            {profile.name}&apos;s Budget
          </h1>

          <p className="mt-4 max-w-2xl text-slate-300">
            This is the private budget dashboard for this profile. Soon this page
            will show accounts, transactions, categories, and monthly budget
            totals.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Ready to assign</p>
            <p className="mt-2 text-3xl font-bold">$0.00</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Spent this month</p>
            <p className="mt-2 text-3xl font-bold">$0.00</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Categories</p>
            <p className="mt-2 text-3xl font-bold">0</p>
          </div>
        </div>
      </section>
    </main>
  );
}
