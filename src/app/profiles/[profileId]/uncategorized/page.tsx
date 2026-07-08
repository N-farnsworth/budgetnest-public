import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { categorizeTransaction } from "./actions";
import { CategorizeRow } from "./CategorizeRow";

export const dynamic = "force-dynamic";

type UncategorizedPageProps = {
  params: Promise<{
    profileId: string;
  }>;
};

export default async function UncategorizedPage({ params }: UncategorizedPageProps) {
  const { profileId } = await params;

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    select: {
      id: true,
      name: true,
      categories: {
        orderBy: { name: "asc" },
        select: { id: true, name: true },
      },
    },
  });

  if (!profile) {
    notFound();
  }

  const transactions = await prisma.transaction.findMany({
    where: {
      profileId,
      categoryId: null,
      splitLines: { none: {} },
    },
    orderBy: { date: "desc" },
    include: { category: true },
  });

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto max-w-4xl px-6 py-10">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            {transactions.length} uncategorized transaction{transactions.length !== 1 ? "s" : ""}
          </h1>
          <a
            href={`/profiles/${profileId}`}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-emerald-400 hover:text-emerald-300"
          >
            Back to budget
          </a>
        </div>

        {transactions.length === 0 ? (
          <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
            <p className="text-slate-400">All transactions are categorized. Nice work!</p>
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900">
            {transactions.map((txn) => {
              const action = categorizeTransaction.bind(null, profileId, txn.id);
              return (
                <CategorizeRow
                  key={txn.id}
                  transaction={txn}
                  categories={profile.categories}
                  action={action}
                />
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
