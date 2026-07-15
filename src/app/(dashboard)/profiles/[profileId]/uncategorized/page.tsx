import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { categorizeTransaction } from "./actions";
import { CategorizeRow } from "./CategorizeRow";
import { QuickCategorize } from "./QuickCategorize";
import { ModeToggle, ModeToggleButtons, QuickSlot, DetailedSlot } from "./ModeToggle";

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

  const quickTransactions = transactions.map((txn) => ({
    id: txn.id,
    payee: txn.payee,
    amountCents: txn.amountCents,
    date: txn.date,
  }));

  return (
    <ModeToggle>
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-2xl text-navy">
          {transactions.length} uncategorized transaction{transactions.length !== 1 ? "s" : ""}
        </h1>
        <div className="flex items-center gap-3">
          {transactions.length > 0 && <ModeToggleButtons />}
          <a
            href={`/profiles/${profileId}`}
            className="rounded-xl border border-border px-4 py-2 text-sm text-text-secondary transition hover:border-sage hover:text-sage"
          >
            Back to budget
          </a>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="mt-8 rounded-xl border border-border bg-white p-8 text-center shadow-sm">
          <p className="text-text-secondary">All transactions are categorized. Nice work!</p>
        </div>
      ) : (
        <div className="mt-8">
          <QuickSlot>
            <QuickCategorize
              transactions={quickTransactions}
              categories={profile.categories}
              profileId={profileId}
            />
          </QuickSlot>
          <DetailedSlot>
            <div className="rounded-xl border border-border bg-white shadow-sm">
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
          </DetailedSlot>
        </div>
      )}
    </ModeToggle>
  );
}
