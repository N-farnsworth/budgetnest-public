import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  createCategory,
  createTransaction,
  assignToCategory,
} from "./actions";
import { MonthPill } from "../../_components/MonthPill";
import { BentoGrid } from "../../_components/BentoGrid";
import { HeroTile } from "../../_components/HeroTile";
import { AccountsTile } from "../../_components/AccountsTile";
import { QuickStatsTile } from "../../_components/QuickStatsTile";
import { CategoriesTile } from "../../_components/CategoriesTile";
import { RecentTransactionsTile } from "../../_components/RecentTransactionsTile";
import { DashboardClient } from "./_components/DashboardClient";
import { SavingsGoalRing } from "../../_components/SavingsGoalRing";
import { StaggerContainer, StaggerItem } from "../../_components/StaggerContainer";
import { BillCalendar } from "../../_components/BillCalendar";
import TileCard from "../../_components/TileCard";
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
    where: { id: profileId },
    include: {
      household: true,
      plaidItems: { select: { id: true, institutionName: true } },
      categories: {
        orderBy: { createdAt: "asc" },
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
        orderBy: { date: "desc" },
        include: {
          category: true,
          splitLines: {
            include: {
              category: { select: { name: true } },
            },
          },
        },
      },
    },
  });

  if (!profile) {
    notFound();
  }

  // Compute rollover from previous month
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

  // Recurring bills for calendar
  const recurringTransactions = await prisma.recurringTransaction.findMany({
    where: { profileId, active: true },
    select: { id: true, dayOfMonth: true, payee: true, amountCents: true },
  });

  const paidRecurringIds = new Set(
    profile.transactions
      .filter((t) => t.recurringTransactionId !== null)
      .map((t) => t.recurringTransactionId!),
  );

  const bills = recurringTransactions.map((r) => ({
    dayOfMonth: r.dayOfMonth,
    payee: r.payee,
    amountCents: r.amountCents,
    isPaid: paidRecurringIds.has(r.id),
  }));

  // Derived data for tiles
  const topCategories = profile.categories
    .map((c) => {
      const plannedCents = c.budgetLines[0]?.plannedCents ?? 0;
      const spentCents = profile.transactions
        .filter((t) => t.categoryId === c.id && t.amountCents < 0)
        .reduce((sum, t) => sum + Math.abs(t.amountCents), 0);
      return { id: c.id, name: c.name, spentCents, plannedCents };
    })
    .sort((a, b) => b.spentCents - a.spentCents);

  // Total "committed" = max(assigned, spent) per category
  // Spending counts as implicit assignment — money is gone whether you planned it or not
  const totalCommittedCents = topCategories.reduce(
    (sum, c) => sum + Math.max(c.plannedCents, c.spentCents),
    0,
  );

  const recentTransactions = profile.transactions.slice(0, 5).map((t) => ({
    id: t.id,
    payee: t.payee,
    categoryName: t.category?.name ?? null,
    amountCents: t.amountCents,
    date: t.date.toISOString(),
  }));

  const budgetUsedPercent =
    budgetSummary.totalPlannedCents > 0
      ? Math.min(
          (budgetSummary.spentThisMonthCents / budgetSummary.totalPlannedCents) * 100,
          100,
        )
      : budgetSummary.incomeThisMonthCents > 0
        ? Math.min(
            (budgetSummary.spentThisMonthCents / budgetSummary.incomeThisMonthCents) * 100,
            100,
          )
        : 0;

  const monthElapsedPercent = Math.round(
    (new Date().getDate() / new Date(currentYear, currentMonth, 0).getDate()) * 100,
  );

  const currentDayOfMonth = new Date().getDate();
  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
  const dailyAverageCents = currentDayOfMonth > 0
    ? Math.round(budgetSummary.spentThisMonthCents / currentDayOfMonth)
    : 0;
  const projectedSpentCents = Math.round(dailyAverageCents * daysInMonth);
  const daysRemaining = daysInMonth - currentDayOfMonth;

  const overBudgetCount = profile.categories.filter((c) => {
    const planned = c.budgetLines[0]?.plannedCents ?? 0;
    if (planned === 0) return false;
    const spent = profile.transactions
      .filter((t) => t.categoryId === c.id && t.amountCents < 0)
      .reduce((sum, t) => sum + Math.abs(t.amountCents), 0);
    return spent > planned;
  }).length;

  const monthLabel = new Date(currentYear, currentMonth - 1).toLocaleString(
    "default",
    { month: "long", year: "numeric" },
  );

  const createTransactionForProfile = createTransaction.bind(null, profile.id);
  const createCategoryForProfile = createCategory.bind(null, profile.id);

  return (
    <section className="mx-auto max-w-6xl p-6 md:p-8">
      <MonthPill year={currentYear} month={currentMonth} />

      <StaggerContainer key={`${currentYear}-${currentMonth}`} className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left column: hero + categories + transactions */}
        <StaggerItem className="lg:col-span-2 flex flex-col gap-4">
          <HeroTile
            monthLabel={monthLabel}
            incomeCents={budgetSummary.incomeThisMonthCents}
            plannedCents={budgetSummary.totalPlannedCents}
            spentCents={budgetSummary.spentThisMonthCents}
            rolloverCents={budgetSummary.rolloverCents}
            budgetUsedPercent={budgetUsedPercent}
            monthElapsedPercent={monthElapsedPercent}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CategoriesTile
              categories={topCategories}
              profileId={profile.id}
              year={currentYear}
              month={currentMonth}
              assignAction={assignToCategory.bind(null, profile.id)}
            />
            <RecentTransactionsTile
              transactions={recentTransactions}
              profileId={profile.id}
            />
          </div>
        </StaggerItem>
        {/* Right column: quick stats + savings goal + accounts */}
        <StaggerItem className="flex flex-col gap-4">
          <QuickStatsTile profileId={profile.id} overBudgetCount={overBudgetCount} />
          <SavingsGoalRing
            profileId={profile.id}
            categories={profile.categories.map((c) => ({ id: c.id, name: c.name }))}
            categorySpentCents={Object.fromEntries(
              profile.categories.map((c) => [
                c.id,
                profile.transactions
                  .filter((t) => t.categoryId === c.id && t.amountCents < 0)
                  .reduce((sum, t) => sum + Math.abs(t.amountCents), 0),
              ])
            )}
          />
          <AccountsTile profileId={profile.id} />
        </StaggerItem>
      </StaggerContainer>

      {bills.length > 0 && (
        <div className="mt-4">
          <TileCard title="Upcoming Bills">
            <BillCalendar bills={bills} currentDay={currentDayOfMonth} />
          </TileCard>
        </div>
      )}

      <DashboardClient
        categories={profile.categories.map((c) => ({ id: c.id, name: c.name }))}
        existingGroups={existingGroups}
        year={currentYear}
        month={currentMonth}
        createTransactionAction={createTransactionForProfile}
        createCategoryAction={createCategoryForProfile}
      />
    </section>
  );
}
