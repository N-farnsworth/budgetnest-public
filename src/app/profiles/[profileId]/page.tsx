import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createCategory, createTransaction } from "./actions";
import { ProfileHeader } from "./_components/ProfileHeader";
import { SummaryCards } from "./_components/SummaryCards";
import { TransactionForm } from "./_components/TransactionForm";
import { CategoryForm } from "./_components/CategoryForm";
import { TransactionList } from "./_components/TransactionList";
import { CategoryList } from "./_components/CategoryList";
import { CurrentMonthPlan } from "./_components/CurrentMonthPlan";

export const dynamic = "force-dynamic";

type ProfilePageProps = {
  params: Promise<{
    profileId: string;
  }>;
};

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { profileId } = await params;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const monthStart = new Date(currentYear, currentMonth - 1, 1);
  const nextMonthStart = new Date(currentYear, currentMonth, 1);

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
        include: {
          budgetLines: {
            where: {
              budgetMonth: {
                year: currentYear,
                month: currentMonth,
              },
            },
          },
        },
      },
      transactions: {
        orderBy: {
          date: "desc",
        },
        include: {
          category: true,
        },
      },
    },
  });

  if (!profile) {
    notFound();
  }

  const transactionsThisMonth = profile.transactions.filter(
    (transaction) =>
      transaction.date >= monthStart && transaction.date < nextMonthStart,
  );

  const spentThisMonthCents = transactionsThisMonth
    .filter((transaction) => transaction.amountCents < 0)
    .reduce(
      (total, transaction) => total + Math.abs(transaction.amountCents),
      0,
    );

  const incomeThisMonthCents = transactionsThisMonth
    .filter((transaction) => transaction.amountCents > 0)
    .reduce((total, transaction) => total + transaction.amountCents, 0);

  const createTransactionForProfile = createTransaction.bind(null, profile.id);
  const createCategoryForProfile = createCategory.bind(null, profile.id);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto max-w-6xl px-6 py-10">
        <ProfileHeader
          householdName={profile.household.name}
          profileName={profile.name}
        />

        <SummaryCards
          incomeThisMonthCents={incomeThisMonthCents}
          spentThisMonthCents={spentThisMonthCents}
          categoryCount={profile.categories.length}
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_2fr]">
          <div className="space-y-6">
            <TransactionForm
              categories={profile.categories}
              action={createTransactionForProfile}
            />

            <CategoryForm action={createCategoryForProfile} />
          </div>

          <div className="space-y-6">
            <CurrentMonthPlan
              profileId={profile.id}
              currentYear={currentYear}
              currentMonth={currentMonth}
              categories={profile.categories}
              transactionsThisMonth={transactionsThisMonth}
            />

            <TransactionList transactions={profile.transactions} />

            <CategoryList categories={profile.categories} />
          </div>
        </div>
      </section>
    </main>
  );
}