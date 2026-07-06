import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createCategory, createTransaction } from "./actions";

export const dynamic = "force-dynamic";

type ProfilePageProps = {
  params: Promise<{
    profileId: string;
  }>;
};

function formatCents(amountCents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amountCents / 100);
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { profileId } = await params;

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

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1);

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

  const createCategoryForProfile = createCategory.bind(null, profile.id);
  const createTransactionForProfile = createTransaction.bind(null, profile.id);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto max-w-6xl px-6 py-10">
        <Link href="/" className="text-sm text-emerald-400 hover:text-emerald-300">
          ← Back to profiles
        </Link>

        <div className="mt-10 rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-emerald-400">
            {profile.household.name}
          </p>

          <h1 className="mt-4 text-4xl font-bold tracking-tight">
            {profile.name}&apos;s Budget
          </h1>

          <p className="mt-4 max-w-2xl text-slate-300">
            This is the private budget dashboard for this profile. Manual
            transactions let us prove the budgeting engine before Plaid sync.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Income this month</p>
            <p className="mt-2 text-3xl font-bold">
              {formatCents(incomeThisMonthCents)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Spent this month</p>
            <p className="mt-2 text-3xl font-bold">
              {formatCents(spentThisMonthCents)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Categories</p>
            <p className="mt-2 text-3xl font-bold">{profile.categories.length}</p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_2fr]">
          <div className="space-y-6">
            <form
              action={createTransactionForProfile}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
            >
              <h2 className="text-xl font-semibold">Add transaction</h2>

              <p className="mt-2 text-sm text-slate-400">
                Track income or spending manually.
              </p>

              <div className="mt-5 space-y-3">
                <input
                  name="date"
                  type="date"
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-emerald-400"
                />

                <input
                  name="payee"
                  placeholder="Payee, like H-E-B or Paycheck"
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    name="amount"
                    placeholder="Amount, like 12.34"
                    inputMode="decimal"
                    required
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
                  />

                  <select
                    name="type"
                    defaultValue="outflow"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-emerald-400"
                  >
                    <option value="outflow">Outflow</option>
                    <option value="inflow">Inflow</option>
                  </select>
                </div>

                <select
                  name="categoryId"
                  defaultValue=""
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-emerald-400"
                >
                  <option value="">Uncategorized</option>

                  {profile.categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>

                <input
                  name="notes"
                  placeholder="Notes, optional"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
                />

                <button
                  type="submit"
                  className="w-full rounded-lg bg-emerald-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-300"
                >
                  Add Transaction
                </button>
              </div>
            </form>

            <form
              action={createCategoryForProfile}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
            >
              <h2 className="text-xl font-semibold">Add category</h2>

              <p className="mt-2 text-sm text-slate-400">
                Create a budget bucket for this profile.
              </p>

              <div className="mt-5 space-y-3">
                <input
                  name="name"
                  placeholder="Category name"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
                />

                <input
                  name="groupName"
                  placeholder="Group, like Monthly Bills"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-400"
                />

                <button
                  type="submit"
                  className="w-full rounded-lg bg-emerald-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-300"
                >
                  Add Category
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="text-xl font-semibold">Transactions</h2>

              {profile.transactions.length === 0 ? (
                <p className="mt-4 text-sm text-slate-400">
                  No transactions yet. Add your first transaction to start
                  tracking this budget.
                </p>
              ) : (
                <div className="mt-5 overflow-hidden rounded-xl border border-slate-800">
                  <div className="grid grid-cols-[1fr_1fr_auto] bg-slate-950 px-4 py-3 text-sm font-medium text-slate-400">
                    <p>Payee</p>
                    <p>Category</p>
                    <p className="text-right">Amount</p>
                  </div>

                  {profile.transactions.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="grid grid-cols-[1fr_1fr_auto] gap-4 border-t border-slate-800 px-4 py-4"
                    >
                      <div>
                        <p className="font-medium">{transaction.payee}</p>
                        <p className="mt-1 text-sm text-slate-500">
                          {formatDate(transaction.date)}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-slate-300">
                          {transaction.category?.name ?? "Uncategorized"}
                        </p>
                        {transaction.notes ? (
                          <p className="mt-1 text-sm text-slate-500">
                            {transaction.notes}
                          </p>
                        ) : null}
                      </div>

                      <p
                        className={
                          transaction.amountCents < 0
                            ? "text-right font-semibold text-rose-300"
                            : "text-right font-semibold text-emerald-300"
                        }
                      >
                        {formatCents(transaction.amountCents)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="text-xl font-semibold">Categories</h2>

              {profile.categories.length === 0 ? (
                <p className="mt-4 text-sm text-slate-400">
                  No categories yet. Add your first category to start shaping
                  this budget.
                </p>
              ) : (
                <div className="mt-5 space-y-3">
                  {profile.categories.map((category) => (
                    <div
                      key={category.id}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-4"
                    >
                      <p className="font-medium">{category.name}</p>

                      <p className="mt-1 text-sm text-slate-500">
                        {category.groupName ?? "Uncategorized group"}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
