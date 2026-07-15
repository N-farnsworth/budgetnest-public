import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/money";
import { SpendingChart } from "@/app/(dashboard)/_components/SpendingChart";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ profileId: string }>;
};

export default async function ReportsPage({ params }: Props) {
  const { profileId } = await params;

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    include: { categories: true },
  });

  if (!profile) notFound();

  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth() + 1;

  // Get last 6 months of data
  const months: { year: number; month: number; start: Date; end: Date }[] = [];
  for (let i = 5; i >= 0; i--) {
    let m = currentMonth - i;
    let y = currentYear;
    while (m <= 0) { m += 12; y--; }
    months.push({
      year: y,
      month: m,
      start: new Date(Date.UTC(y, m - 1, 1)),
      end: new Date(Date.UTC(y, m, 1)),
    });
  }

  const sixMonthsAgo = months[0].start;

  const transactions = await prisma.transaction.findMany({
    where: {
      profileId,
      date: { gte: sixMonthsAgo },
      amountCents: { lt: 0 },
    },
    select: {
      date: true,
      amountCents: true,
      categoryId: true,
      splitLines: {
        select: { categoryId: true, amountCents: true },
      },
    },
  });

  // Spending by category (current month)
  const thisMonthStart = months[5].start;
  const thisMonthEnd = months[5].end;
  const thisMonthTxns = transactions.filter((t) => {
    const d = new Date(t.date).getTime();
    return d >= thisMonthStart.getTime() && d < thisMonthEnd.getTime();
  });

  const categoryMap = new Map(profile.categories.map((c) => [c.id, c.name]));
  const spendByCategory = new Map<string, number>();

  for (const txn of thisMonthTxns) {
    if (txn.splitLines.length > 0) {
      // Split transaction: attribute each split line to its category
      for (const sl of txn.splitLines) {
        const name = categoryMap.get(sl.categoryId) ?? "Unknown";
        spendByCategory.set(name, (spendByCategory.get(name) ?? 0) + sl.amountCents);
      }
    } else {
      const name = txn.categoryId ? (categoryMap.get(txn.categoryId) ?? "Unknown") : "Uncategorized";
      spendByCategory.set(name, (spendByCategory.get(name) ?? 0) + Math.abs(txn.amountCents));
    }
  }

  const categoryBreakdown = [...spendByCategory.entries()]
    .sort((a, b) => b[1] - a[1]);

  const thisMonthTotal = categoryBreakdown.reduce((sum, [, cents]) => sum + cents, 0);

  // Month-over-month totals
  const monthlyTotals = months.map(({ year, month, start, end }) => {
    const total = transactions
      .filter((t) => {
        const d = new Date(t.date).getTime();
        return d >= start.getTime() && d < end.getTime();
      })
      .reduce((sum, t) => sum + Math.abs(t.amountCents), 0);
    return { year, month, total };
  });

  // Category trends (top 5 categories by this month spend, over 6 months)
  const topCategories = categoryBreakdown.slice(0, 5).map(([name]) => name);
  const categoryTrends = topCategories.map((catName) => {
    const catId = profile.categories.find((c) => c.name === catName)?.id;
    const monthly = months.map(({ year, month, start, end }) => {
      const monthTxns = transactions.filter((t) => {
        const d = new Date(t.date).getTime();
        return d >= start.getTime() && d < end.getTime();
      });

      let total = 0;
      for (const t of monthTxns) {
        if (t.splitLines.length > 0) {
          // Sum split lines attributed to this category
          for (const sl of t.splitLines) {
            if (catId && sl.categoryId === catId) {
              total += sl.amountCents;
            }
          }
        } else {
          if (catName === "Uncategorized") {
            if (t.categoryId === null) total += Math.abs(t.amountCents);
          } else {
            if (t.categoryId === catId) total += Math.abs(t.amountCents);
          }
        }
      }
      return { year, month, total };
    });
    return { name: catName, monthly };
  });

  const monthLabel = (y: number, m: number) =>
    `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${y}`;

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-heading text-3xl text-navy">Reports</h1>
        <a
          href={`/profiles/${profileId}`}
          className="rounded-xl border border-border px-4 py-2 text-sm text-text-secondary transition hover:border-sage hover:text-sage"
        >
          Back to Budget
        </a>
      </div>

      {/* Spending Trends */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-text-primary">Spending Trends</h2>
        <p className="mt-1 text-sm text-text-secondary">Last 6 months of total spending.</p>
        <div className="mt-4">
          <SpendingChart profileId={profileId} />
        </div>
      </section>

      {/* Spending by Category - Current Month */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-text-primary">
          Spending by Category — {monthLabel(currentYear, currentMonth)}
        </h2>
        <p className="mt-1 text-sm text-text-secondary">
          Total: {formatCents(-thisMonthTotal)}
        </p>

        {categoryBreakdown.length === 0 ? (
          <p className="mt-4 text-sm text-text-tertiary">No spending this month.</p>
        ) : (
          <div className="mt-4 space-y-2">
            {categoryBreakdown.map(([name, cents]) => {
              const pct = thisMonthTotal > 0 ? (cents / thisMonthTotal) * 100 : 0;
              return (
                <div key={name} className="flex items-center gap-4">
                  <div className="w-32 truncate text-sm text-text-primary">{name}</div>
                  <div className="flex-1">
                    <div className="h-6 rounded-md bg-surface-alt">
                      <div
                        className="h-6 rounded-md bg-sage"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <div className="w-24 text-right text-sm font-medium text-text-primary">
                    {formatCents(-cents)}
                  </div>
                  <div className="w-12 text-right text-xs text-text-tertiary">
                    {pct.toFixed(0)}%
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Month-over-Month Spending */}
      <section className="mt-12">
        <h2 className="text-xl font-semibold text-text-primary">Monthly Spending (last 6 months)</h2>
        <div className="mt-4 overflow-hidden rounded-xl border border-border">
          <div className="grid grid-cols-[1fr_7rem] gap-4 bg-surface-alt px-4 py-3 text-sm font-medium text-text-secondary">
            <p>Month</p>
            <p className="text-right">Spent</p>
          </div>
          {monthlyTotals.map(({ year, month, total }) => (
            <div
              key={`${year}-${month}`}
              className="grid grid-cols-[1fr_7rem] items-center gap-4 border-t border-border px-4 py-3"
            >
              <p className="text-sm text-text-primary">{monthLabel(year, month)}</p>
              <p className="text-right text-sm font-medium text-mauve">
                {formatCents(-total)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Category Trends */}
      {categoryTrends.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-semibold text-text-primary">Category Trends (top 5)</h2>
          <p className="mt-1 text-sm text-text-secondary">
            Spending per category over the last 6 months.
          </p>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-text-secondary">
                  <th className="bg-surface-alt py-3 pr-4 text-left font-medium">Category</th>
                  {months.map(({ year, month }) => (
                    <th
                      key={`${year}-${month}`}
                      className="bg-surface-alt px-3 py-3 text-right font-medium"
                    >
                      {monthLabel(year, month)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {categoryTrends.map(({ name, monthly }) => (
                  <tr key={name} className="border-b border-border">
                    <td className="py-3 pr-4 font-medium text-text-primary">{name}</td>
                    {monthly.map(({ year, month, total }) => (
                      <td
                        key={`${year}-${month}`}
                        className="px-3 py-3 text-right text-mauve"
                      >
                        {total > 0 ? formatCents(-total) : "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
