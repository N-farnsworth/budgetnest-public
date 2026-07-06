export type BudgetCalculationCategory = {
  budgetLines?: {
    plannedCents: number;
  }[];
};

export type BudgetCalculationTransaction = {
  date: Date;
  amountCents: number;
  categoryId: string | null;
};

export function getCurrentBudgetMonth(now = new Date()) {
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const monthStart = new Date(currentYear, currentMonth - 1, 1);
  const nextMonthStart = new Date(currentYear, currentMonth, 1);

  return {
    currentYear,
    currentMonth,
    monthStart,
    nextMonthStart,
  };
}

type CalculateBudgetSummaryInput<
  TTransaction extends BudgetCalculationTransaction,
  TCategory extends BudgetCalculationCategory,
> = {
  transactions: TTransaction[];
  categories: TCategory[];
  monthStart: Date;
  nextMonthStart: Date;
};

export function calculateBudgetSummary<
  TTransaction extends BudgetCalculationTransaction,
  TCategory extends BudgetCalculationCategory,
>({
  transactions,
  categories,
  monthStart,
  nextMonthStart,
}: CalculateBudgetSummaryInput<TTransaction, TCategory>) {
  const transactionsThisMonth = transactions.filter(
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

  const totalPlannedCents = categories.reduce((total, category) => {
    const plannedCents = category.budgetLines?.[0]?.plannedCents ?? 0;
    return total + plannedCents;
  }, 0);

  const leftToPlanCents = incomeThisMonthCents - totalPlannedCents;

  return {
    transactionsThisMonth,
    spentThisMonthCents,
    incomeThisMonthCents,
    totalPlannedCents,
    leftToPlanCents,
  };
}