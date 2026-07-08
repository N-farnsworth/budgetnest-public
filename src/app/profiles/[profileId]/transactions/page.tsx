import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TransactionSearch } from "./TransactionSearch";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ profileId: string }>;
  searchParams: Promise<{ [key: string]: string | undefined }>;
};

export default async function TransactionsPage({ params, searchParams }: Props) {
  const { profileId } = await params;
  const search = await searchParams;

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: {
      categories: { orderBy: { name: "asc" } },
    },
  });

  if (!profile) notFound();

  const where: any = { profileId };

  if (search.payee) {
    where.payee = { contains: search.payee };
  }

  if (search.categoryId === "uncategorized") {
    where.categoryId = null;
  } else if (search.categoryId) {
    where.categoryId = search.categoryId;
  }

  if (search.accountId) {
    where.plaidAccountId = search.accountId;
  }

  if (search.from || search.to) {
    where.date = {};
    if (search.from) where.date.gte = new Date(`${search.from}T00:00:00Z`);
    if (search.to) where.date.lte = new Date(`${search.to}T23:59:59Z`);
  }

  if (search.minAmount || search.maxAmount) {
    where.amountCents = {};
    if (search.minAmount) {
      const cents = Math.round(parseFloat(search.minAmount) * 100);
      where.amountCents.gte = -cents;
    }
    if (search.maxAmount) {
      const cents = Math.round(parseFloat(search.maxAmount) * 100);
      where.amountCents.lte = -cents;
    }
  }

  if (search.type === "inflow") {
    where.amountCents = { ...where.amountCents, gt: 0 };
  } else if (search.type === "outflow") {
    where.amountCents = { ...where.amountCents, lt: 0 };
  }

  const transactions = await prisma.transaction.findMany({
    where,
    orderBy: { date: "desc" },
    take: 100,
    include: { category: true },
  });

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">All Transactions</h1>
          <a
            href={`/profiles/${profileId}`}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-emerald-400 hover:text-emerald-300"
          >
            Back to Budget
          </a>
        </div>

        <TransactionSearch
          profileId={profileId}
          categories={profile.categories}
          transactions={transactions}
          filters={search}
        />
      </div>
    </main>
  );
}
