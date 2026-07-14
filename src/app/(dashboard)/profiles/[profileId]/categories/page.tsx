import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  createCategory,
  deleteCategory,
  renameCategory,
} from "../actions";
import {
  getCurrentBudgetMonth,
  getBudgetMonth,
} from "@/domain/budget/calculations";
import { CategoriesClient } from "./CategoriesClient";

export const dynamic = "force-dynamic";

type CategoriesPageProps = {
  params: Promise<{ profileId: string }>;
  searchParams: Promise<{ year?: string; month?: string }>;
};

export default async function CategoriesPage({
  params,
  searchParams,
}: CategoriesPageProps) {
  const { profileId } = await params;
  const sp = await searchParams;

  const now = getCurrentBudgetMonth();
  const selectedYear = sp.year ? parseInt(sp.year, 10) : now.currentYear;
  const selectedMonth = sp.month ? parseInt(sp.month, 10) : now.currentMonth;

  const { year: currentYear, month: currentMonth } = getBudgetMonth(
    selectedYear,
    selectedMonth,
  );

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    select: { id: true },
  });

  if (!profile) {
    notFound();
  }

  const categories = await prisma.category.findMany({
    where: { profileId },
    orderBy: [{ groupName: "asc" }, { name: "asc" }],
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
  });

  const existingGroups = [
    ...new Set(
      categories
        .map((c) => c.groupName)
        .filter((g): g is string => g !== null),
    ),
  ];

  const _uncategorizedCount = await prisma.transaction.count({
    where: { profileId, categoryId: null, splitLines: { none: {} } },
  });

  const createCategoryForProfile = createCategory.bind(null, profileId);
  const deleteCategoryForProfile = deleteCategory.bind(null, profileId);
  const renameCategoryForProfile = renameCategory.bind(null, profileId);

  return (
    <section className="mx-auto max-w-4xl">
      <CategoriesClient
        categories={categories}
        existingGroups={existingGroups}
        year={currentYear}
        month={currentMonth}
        createAction={createCategoryForProfile}
        deleteAction={deleteCategoryForProfile}
        renameAction={renameCategoryForProfile}
      />
    </section>
  );
}
