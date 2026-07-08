import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { renameProfile, deleteProfile } from "@/app/actions";
import {
  createCategory,
  createRecurring,
  createTransaction,
  deleteCategory,
  deleteRecurring,
  deleteTransaction,
  editTransaction,
  renameCategory,
  setCategoryPlan,
  splitTransaction,
  unsplitTransaction,
} from "./actions";
import { ProfileHeader } from "./_components/ProfileHeader";
import { SummaryCards } from "./_components/SummaryCards";
import { TransactionForm } from "./_components/TransactionForm";
import { CategoryForm } from "./_components/CategoryForm";
import { TransactionList } from "./_components/TransactionList";
import { CategoryList } from "./_components/CategoryList";
import { CurrentMonthPlan } from "./_components/CurrentMonthPlan";
import { ConnectedBanks } from "./_components/ConnectedBanks";
import { PlaidLinkButton } from "./_components/PlaidLinkButton";
import { SyncButton } from "./_components/SyncButton";
import { ProfileSettings } from "./_components/ProfileSettings";
import { RecurringForm } from "./_components/RecurringForm";
import { RecurringList } from "./_components/RecurringList";
import { UpcomingRecurring } from "./_components/UpcomingRecurring";
import { MonthNavigator } from "./_components/MonthNavigator";
import { AccountBalances } from "./_components/AccountBalances";
import {
  calculateBudgetSummary,
  getBudgetMonth,
  getCurrentBudgetMonth,
} from "@/domain/budget/calculations";
import { generateRecurringTransactions } from "@/domain/recurring/generate";

export const dynamic = "force-dynamic";

type ProfilePageProps = {
  params: Promise<{
    profileId: string;
  }>;
  searchParams: Promise<{
    year?: string;
    month?: string;
  }>;
};

export default async function ProfilePage({ params, searchParams }: ProfilePageProps) {
  const { profileId } = await params;
  const sp = await searchParams;

  const now = getCurrentBudgetMonth();
  const selectedYear = sp.year ? parseInt(sp.year, 10) : now.currentYear;
  const selectedMonth = sp.month ? parseInt(sp.month, 10) : now.currentMonth;

  const { year: currentYear, month: currentMonth, monthStart, nextMonthStart } =
    getBudgetMonth(selectedYear, selectedMonth);

  await generateRecurringTransactions(profileId, currentYear, currentMonth);

  const profile = await prisma.profile.findUnique({
    where: {
      id: profileId,
    },
    include: {
      household: true,
      plaidItems: { select: { id: true, institutionName: true } },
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
          OR: [
            { date: { gte: monthStart, lt: nextMonthStart } },
            {
              assignedBudgetYear: currentYear,
              assignedBudgetMonth: currentMonth,
              amountCents: { gt: 0 },
            },
          ],
        },
        orderBy: {
          date: "desc",
        },
        include: {
          category: true,
          splitLines: {
            include: {
              category: { select: { name: true } },
            },
          },
        },
      },
      recurringTransactions: {
        where: { active: true },
        orderBy: { dayOfMonth: "asc" },
        include: {
          category: true,
          _count: { select: { transactions: true } },
        },
      },
    },
  });

  if (!profile) {
    notFound();
  }

  // Compute rollover from previous month (planned - spent = surplus added to this month)
  const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
  const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;
  const prevMonthStart = new Date(Date.UTC(prevYear, prevMonth - 1, 1));
  const prevNextMonthStart = new Date(Date.UTC(prevYear, prevMonth, 1));

  const prevTransactions = await prisma.transaction.findMany({
    where: {
      profileId,
      date: { gte: prevMonthStart, lt: prevNextMonthStart },
      amountCents: { lt: 0 },
      isTransfer: false,
    },
    select: { amountCents: true },
  });

  const prevBudgetLines = await prisma.budgetLine.findMany({
    where: {
      budgetMonth: { profileId, year: prevYear, month: prevMonth },
    },
    select: { plannedCents: true },
  });

  const prevSpentCents = prevTransactions.reduce(
    (sum, t) => sum + Math.abs(t.amountCents),
    0,
  );
  const prevPlannedCents = prevBudgetLines.reduce(
    (sum, l) => sum + l.plannedCents,
    0,
  );
  const rolloverCents = Math.max(0, prevPlannedCents - prevSpentCents);

  const budgetSummary = calculateBudgetSummary({
    transactions: profile.transactions,
    categories: profile.categories,
    monthStart,
    nextMonthStart,
    rolloverCents,
  });

  const uncategorizedCount = await prisma.transaction.count({
    where: { profileId, categoryId: null, splitLines: { none: {} } },
  });

  const existingGroups = [
    ...new Set(
      profile.categories
        .map((c) => c.groupName)
        .filter((g): g is string => g !== null)
    ),
  ];

  const createTransactionForProfile = createTransaction.bind(null, profile.id);
  const createCategoryForProfile = createCategory.bind(null, profile.id);
  const createRecurringForProfile = createRecurring.bind(null, profile.id);
  const deleteCategoryForProfile = deleteCategory.bind(null, profile.id);
  const deleteRecurringForProfile = deleteRecurring.bind(null, profile.id);
  const renameCategoryForProfile = renameCategory.bind(null, profile.id);
  const editTransactionForProfile = editTransaction.bind(null, profile.id);
  const deleteTransactionForProfile = deleteTransaction.bind(null, profile.id);
  const splitTransactionForProfile = splitTransaction.bind(null, profile.id);
  const unsplitTransactionForProfile = unsplitTransaction.bind(null, profile.id);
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

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <PlaidLinkButton profileId={profile.id} />
          <SyncButton
            profileId={profile.id}
            hasLinkedAccounts={profile.plaidItems.length > 0}
          />
          <ConnectedBanks profileId={profile.id} plaidItems={profile.plaidItems} />
        </div>

        <div className="mt-8">
          <MonthNavigator year={currentYear} month={currentMonth} />
        </div>

        <SummaryCards
          incomeThisMonthCents={budgetSummary.incomeThisMonthCents}
          totalPlannedCents={budgetSummary.totalPlannedCents}
          leftToPlanCents={budgetSummary.leftToPlanCents}
          spentThisMonthCents={budgetSummary.spentThisMonthCents}
          categoryCount={profile.categories.length}
          rolloverCents={budgetSummary.rolloverCents}
        />

        <div className="mt-8">
          <AccountBalances profileId={profile.id} />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_2fr]">
          <div className="space-y-6">
            <TransactionForm
              categories={profile.categories}
              year={currentYear}
              month={currentMonth}
              action={createTransactionForProfile}
            />

            <CategoryForm
              year={currentYear}
              month={currentMonth}
              existingGroups={existingGroups}
              action={createCategoryForProfile}
            />

            <RecurringForm
              categories={profile.categories}
              year={currentYear}
              month={currentMonth}
              action={createRecurringForProfile}
            />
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
              splitAction={splitTransactionForProfile}
              unsplitAction={unsplitTransactionForProfile}
            />

            <div className="flex flex-wrap gap-3">
              <a
                href={`/profiles/${profileId}/transactions`}
                className="inline-block rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-emerald-400 hover:text-emerald-300"
              >
                Search all transactions
              </a>
              <a
                href={`/profiles/${profileId}/uncategorized`}
                className="inline-block rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-emerald-400 hover:text-emerald-300"
              >
                Uncategorized inbox{uncategorizedCount > 0 ? ` (${uncategorizedCount})` : ""}
              </a>
              <a
                href={`/profiles/${profileId}/reports`}
                className="inline-block rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-emerald-400 hover:text-emerald-300"
              >
                Reports
              </a>
              <a
                href={`/profiles/${profileId}/payees`}
                className="inline-block rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-emerald-400 hover:text-emerald-300"
              >
                Manage payees
              </a>
              <a
                href={`/api/export/${profileId}`}
                className="inline-block rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-emerald-400 hover:text-emerald-300"
              >
                Export CSV
              </a>
            </div>

            <UpcomingRecurring
              recurringTransactions={profile.recurringTransactions}
              transactions={profile.transactions}
              year={currentYear}
              month={currentMonth}
              today={new Date()}
            />

            <RecurringList
              items={profile.recurringTransactions.map((r) => ({
                ...r,
                generatedCount: r._count.transactions,
              }))}
              deleteAction={deleteRecurringForProfile}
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
