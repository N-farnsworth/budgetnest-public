export type BudgetCalculationCategory = {
  budgetLines?: {
    plannedCents: number;
  }[];
};

export type BudgetCalculationTransaction = {
  date: Date | string;
  amountCents: number;
  categoryId: string | null;
  assignedBudgetYear: number | null;
  assignedBudgetMonth: number | null;
  isTransfer: boolean;
};

export function getCurrentBudgetMonth(now = new Date()) {
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth() + 1;

  const monthStart = new Date(Date.UTC(currentYear, currentMonth - 1, 1));
  const nextMonthStart = new Date(Date.UTC(currentYear, currentMonth, 1));

  return {
    currentYear,
    currentMonth,
    monthStart,
    nextMonthStart,
  };
}

export function getBudgetMonth(year: number, month: number) {
  const monthStart = new Date(Date.UTC(year, month - 1, 1));
  const nextMonthStart = new Date(Date.UTC(year, month, 1));

  return { year, month, monthStart, nextMonthStart };
}

type CalculateBudgetSummaryInput<
  TTransaction extends BudgetCalculationTransaction,
  TCategory extends BudgetCalculationCategory,
> = {
  transactions: TTransaction[];
  categories: TCategory[];
  monthStart: Date;
  nextMonthStart: Date;
  rolloverCents?: number;
};

export function calculateBudgetSummary<
  TTransaction extends BudgetCalculationTransaction,
  TCategory extends BudgetCalculationCategory,
>({
  transactions,
  categories,
  monthStart,
  nextMonthStart,
  rolloverCents = 0,
}: CalculateBudgetSummaryInput<TTransaction, TCategory>) {
  const year = monthStart.getUTCFullYear();
  const month = monthStart.getUTCMonth() + 1;

  const transactionsThisMonth = transactions.filter((transaction) => {
    const t = new Date(transaction.date).getTime();
    return t >= monthStart.getTime() && t < nextMonthStart.getTime();
  });

  const spentThisMonthCents = transactionsThisMonth
    .filter((transaction) => transaction.amountCents < 0 && !transaction.isTransfer)
    .reduce(
      (total, transaction) => total + Math.abs(transaction.amountCents),
      0,
    );

  // Income uses assigned budget month if set, otherwise falls back to transaction date
  const incomeThisMonthCents = transactions
    .filter((transaction) => {
      if (transaction.amountCents <= 0) return false;
      if (transaction.isTransfer) return false;
      if (transaction.assignedBudgetYear && transaction.assignedBudgetMonth) {
        return (
          transaction.assignedBudgetYear === year &&
          transaction.assignedBudgetMonth === month
        );
      }
      const t = new Date(transaction.date).getTime();
      return t >= monthStart.getTime() && t < nextMonthStart.getTime();
    })
    .reduce((total, transaction) => total + transaction.amountCents, 0);

  const totalPlannedCents = categories.reduce((total, category) => {
    const plannedCents = category.budgetLines?.[0]?.plannedCents ?? 0;
    return total + plannedCents;
  }, 0);

  const leftToPlanCents = incomeThisMonthCents + rolloverCents - totalPlannedCents;

  return {
    transactionsThisMonth,
    spentThisMonthCents,
    incomeThisMonthCents,
    totalPlannedCents,
    leftToPlanCents,
    rolloverCents,
  };
}