import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createCategory } from "./actions";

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
      categories: {
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  });

  if (!profile) {
    notFound();
  }

  const createCategoryForProfile = createCategory.bind(null, profile.id);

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
            This is the private budget dashboard for this profile. Categories
            are the first budget buckets we can assign spending to later.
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
            <p className="mt-2 text-3xl font-bold">{profile.categories.length}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_2fr]">
          <form
            action={createCategoryForProfile}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
          >
            <h2 className="text-xl font-semibold">Add category</h2>

            <p className="mt-2 text-sm text-slate-400">
              Create a budget bucket for this profile.
            </p>

            <div className="mt-5 space-y-3">
              <input
                name="name"
                placeholder="Category name"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
              />

              <input
                name="groupName"
                placeholder="Group, like Monthly Bills"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
              />

              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-300"
              >
                Add Category
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h2 className="text-xl font-semibold">Categories</h2>

            {profile.categories.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">
                No categories yet. Add your first category to start shaping this
                budget.
              </p>
            ) : (
              <div className="mt-5 space-y-3">
                {profile.categories.map((category) => (
                  <div
                    key={category.id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                  >
                    <p className="font-medium">{category.name}</p>

                    <p className="mt-1 text-sm text-slate-500">
                      {category.groupName ?? "Uncategorized group"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
