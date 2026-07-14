import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { RecurringList } from "../_components/RecurringList";
import { createRecurring, deleteRecurring } from "../actions";
import { RecurringClient } from "./RecurringClient";

export const dynamic = "force-dynamic";

type RecurringPageProps = {
  params: Promise<{ profileId: string }>;
  searchParams: Promise<{ year?: string; month?: string }>;
};

export default async function RecurringPage({ params, searchParams }: RecurringPageProps) {
  const { profileId } = await params;
  const sp = await searchParams;

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    select: { id: true },
  });

  if (!profile) {
    notFound();
  }

  const recurringItems = await prisma.recurringTransaction.findMany({
    where: { profileId, active: true },
    orderBy: { dayOfMonth: "asc" },
    include: {
      category: true,
      _count: { select: { transactions: true } },
    },
  });

  const categories = await prisma.category.findMany({
    where: { profileId },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const now = new Date();
  const year = sp.year ? parseInt(sp.year, 10) : now.getFullYear();
  const month = sp.month ? parseInt(sp.month, 10) : now.getMonth() + 1;

  const createRecurringAction = createRecurring.bind(null, profileId);
  const deleteRecurringAction = deleteRecurring.bind(null, profileId);

  const items = recurringItems.map((r) => ({
    ...r,
    generatedCount: r._count.transactions,
  }));

  return (
    <RecurringClient
      items={items}
      categories={categories}
      year={year}
      month={month}
      createAction={createRecurringAction}
      deleteAction={deleteRecurringAction}
    />
  );
}
