import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { renameProfile, deleteProfile } from "@/app/actions";
import {
  createCategory,
  createTransaction,
  deleteCategory,
  deleteTransaction,
  editTransaction,
  renameCategory,
  setCategoryPlan,
} from "./actions";
import { ProfileHeader } from "./_components/ProfileHeader";
import { SummaryCards } from "./_components/SummaryCards";
import { TransactionForm } from "./_components/TransactionForm";
import { CategoryForm } from "./_components/CategoryForm";
import { TransactionList } from "./_components/TransactionList";
import { CategoryList } from "./_components/CategoryList";
import { CurrentMonthPlan } from "./_components/CurrentMonthPlan";
import { ProfileSettings } from "./_components/ProfileSettings";
import {
  calculateBudgetSummary,
  getCurrentBudgetMonth,
} from "@/domain/budget/calculations";

export const dynamic = "force-dynamic";

type ProfilePageProps = {
  params: Promise<{
    profileId: string;
  }>;
};

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { profileId } = await params;

  const { currentYear, currentMonth, monthStart, nextMonthStart } =
    getCurrentBudgetMonth();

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
        where: {
          date: { gte: monthStart, lt: nextMonthStart },
        },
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

  const budgetSummary = calculateBudgetSummary({
    transactions: profile.transactions,
    categories: profile.categories,
    monthStart,
    nextMonthStart,
  });

  const createTransactionForProfile = createTransaction.bind(null, profile.id);
  const createCategoryForProfile = createCategory.bind(null, profile.id);
  const deleteCategoryForProfile = deleteCategory.bind(null, profile.id);
  const renameCategoryForProfile = renameCategory.bind(null, profile.id);
  const editTransactionForProfile = editTransaction.bind(null, profile.id);
  const deleteTransactionForProfile = deleteTransaction.bind(null, profile.id);
  const setCategoryPlanForProfile = setCategoryPlan.bind(null, profile.id);
  const renameProfileAction = renameProfile.bind(null, profile.id);
  const deleteProfileAction = deleteProfile.bind(null, profile.id);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto max-w-6xl px-6 py-10">
        <ProfileHeader
          householdName={profile.household.name}
          profileName={profile.name}
        />

        <SummaryCards
          incomeThisMonthCents={budgetSummary.incomeThisMonthCents}
          totalPlannedCents={budgetSummary.totalPlannedCents}
          leftToPlanCents={budgetSummary.leftToPlanCents}
          spentThisMonthCents={budgetSummary.spentThisMonthCents}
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
              transactionsThisMonth={budgetSummary.transactionsThisMonth}
              setCategoryPlanAction={setCategoryPlanForProfile}
            />

            <TransactionList
              transactions={profile.transactions}
              categories={profile.categories}
              editAction={editTransactionForProfile}
              deleteAction={deleteTransactionForProfile}
            />

            <CategoryList
              categories={profile.categories}
              deleteAction={deleteCategoryForProfile}
              renameAction={renameCategoryForProfile}
            />

            <ProfileSettings
              profileName={profile.name}
              renameAction={renameProfileAction}
              deleteAction={deleteProfileAction}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
