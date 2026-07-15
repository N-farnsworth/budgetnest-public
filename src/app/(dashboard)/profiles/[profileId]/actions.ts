"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseMonthNumber, parseYearNumber } from "@/lib/form-parsing";
import { parseDollarAmountToCents } from "@/lib/money";
import { ActionResult } from "@/lib/action-result";

function profilePath(profileId: string, formData: FormData) {
  const year = formData.get("_year");
  const month = formData.get("_month");
  const base = `/profiles/${profileId}`;
  if (year && month) return `${base}?year=${year}&month=${month}`;
  return base;
}

export async function createCategory(
  profileId: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const rawName = formData.get("name");
  const rawGroupName = formData.get("groupName");

  if (typeof rawName !== "string") {
    return { success: false, error: "Category name is required." };
  }

  const name = rawName.trim();

  if (name.length === 0) {
    return { success: false, error: "Category name cannot be empty." };
  }

  if (name.length > 40) {
    return { success: false, error: "Category name must be 40 characters or fewer." };
  }

  const groupName =
    typeof rawGroupName === "string" && rawGroupName.trim().length > 0
      ? rawGroupName.trim()
      : null;

  const profile = await prisma.profile.findUnique({
    where: {
      id: profileId,
    },
  });

  if (!profile) {
    return { success: false, error: "Profile not found." };
  }

  const existingCategory = await prisma.category.findFirst({
    where: {
      profileId,
      name,
    },
  });

  if (existingCategory) {
    return { success: false, error: `A category named "${name}" already exists.` };
  }

  await prisma.category.create({
    data: {
      profileId,
      name,
      groupName,
    },
  });

  revalidatePath(`/profiles/${profileId}`);
  revalidatePath(`/profiles/${profileId}/categories`);

  if (formData.get("_modal") === "1") {
    return { success: true, error: undefined };
  }

  redirect(profilePath(profileId, formData));
}

export async function createTransaction(
  profileId: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const rawDate = formData.get("date");
  const rawPayee = formData.get("payee");
  const rawAmount = formData.get("amount");
  const rawType = formData.get("type");
  const rawCategoryId = formData.get("categoryId");
  const rawNotes = formData.get("notes");

  if (typeof rawDate !== "string" || rawDate.trim().length === 0) {
    return { success: false, error: "Transaction date is required." };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    return { success: false, error: "Date must be YYYY-MM-DD format." };
  }

  if (typeof rawPayee !== "string") {
    return { success: false, error: "Payee is required." };
  }

  const payee = rawPayee.trim();

  if (payee.length === 0) {
    return { success: false, error: "Payee cannot be empty." };
  }

  if (payee.length > 80) {
    return { success: false, error: "Payee must be 80 characters or fewer." };
  }

  if (typeof rawAmount !== "string") {
    return { success: false, error: "Amount is required." };
  }

  if (rawType !== "outflow" && rawType !== "inflow") {
    return { success: false, error: "Transaction type must be outflow or inflow." };
  }

  let cents: number;
  try {
    cents = parseDollarAmountToCents(rawAmount);
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Invalid amount." };
  }

  const amountCents = rawType === "outflow" ? -cents : cents;

  const categoryId =
    typeof rawCategoryId === "string" && rawCategoryId.trim().length > 0
      ? rawCategoryId
      : null;

  const notes =
    typeof rawNotes === "string" && rawNotes.trim().length > 0
      ? rawNotes.trim()
      : null;

  const profile = await prisma.profile.findUnique({
    where: {
      id: profileId,
    },
  });

  if (!profile) {
    return { success: false, error: "Profile not found." };
  }

  if (categoryId) {
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        profileId,
      },
    });

    if (!category) {
      return { success: false, error: "Category not found for this profile." };
    }
  }

  await prisma.transaction.create({
    data: {
      profileId,
      categoryId,
      date: new Date(`${rawDate}T00:00:00Z`),
      payee,
      notes,
      amountCents,
    },
  });

  revalidatePath(`/profiles/${profileId}`);

  if (formData.get("_modal") === "1") {
    return { success: true, error: undefined };
  }

  redirect(profilePath(profileId, formData));
}

export async function setCategoryPlan(
  profileId: string,
  categoryId: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const rawPlanned = formData.get("planned");

  let year: number;
  let month: number;
  try {
    year = parseYearNumber(formData.get("year"));
    month = parseMonthNumber(formData.get("month"));
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Invalid date." };
  }

  if (typeof rawPlanned !== "string") {
    return { success: false, error: "Planned amount is required." };
  }

  let plannedCents: number;
  try {
    plannedCents = parseDollarAmountToCents(rawPlanned);
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Invalid amount." };
  }

  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      profileId,
    },
  });

  if (!category) {
    return { success: false, error: "Category not found for this profile." };
  }

  await prisma.$transaction(async (tx) => {
    const budgetMonth = await tx.budgetMonth.upsert({
      where: {
        profileId_year_month: {
          profileId,
          year,
          month,
        },
      },
      update: {},
      create: {
        profileId,
        year,
        month,
      },
    });

    await tx.budgetLine.upsert({
      where: {
        budgetMonthId_categoryId: {
          budgetMonthId: budgetMonth.id,
          categoryId,
        },
      },
      update: {
        plannedCents,
      },
      create: {
        budgetMonthId: budgetMonth.id,
        categoryId,
        plannedCents,
      },
    });
  });

  revalidatePath(`/profiles/${profileId}`);
  redirect(profilePath(profileId, formData));
}

export async function assignToCategory(
  profileId: string,
  categoryId: string,
  plannedCents: number,
  year: number,
  month: number,
): Promise<void> {
  "use server";

  const category = await prisma.category.findFirst({
    where: { id: categoryId, profileId },
  });
  if (!category) return;

  await prisma.$transaction(async (tx) => {
    const budgetMonth = await tx.budgetMonth.upsert({
      where: {
        profileId_year_month: { profileId, year, month },
      },
      update: {},
      create: { profileId, year, month },
    });

    await tx.budgetLine.upsert({
      where: {
        budgetMonthId_categoryId: {
          budgetMonthId: budgetMonth.id,
          categoryId,
        },
      },
      update: { plannedCents },
      create: { budgetMonthId: budgetMonth.id, categoryId, plannedCents },
    });
  });

  revalidatePath(`/profiles/${profileId}`);
}

export async function renameCategory(
  profileId: string,
  categoryId: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const rawName = formData.get("name");

  if (typeof rawName !== "string") {
    return { success: false, error: "Category name is required." };
  }

  const name = rawName.trim();

  if (name.length === 0) {
    return { success: false, error: "Category name cannot be empty." };
  }

  if (name.length > 40) {
    return { success: false, error: "Category name must be 40 characters or fewer." };
  }

  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      profileId,
    },
  });

  if (!category) {
    return { success: false, error: "Category not found for this profile." };
  }

  if (category.name === name) {
    return { success: true };
  }

  const existing = await prisma.category.findFirst({
    where: {
      profileId,
      name,
      id: { not: categoryId },
    },
  });

  if (existing) {
    return { success: false, error: `A category named "${name}" already exists.` };
  }

  await prisma.category.update({
    where: { id: category.id },
    data: { name },
  });

  revalidatePath(`/profiles/${profileId}`);
  return { success: true };
}

export async function deleteCategory(
  profileId: string,
  categoryId: string,
) {
  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      profileId,
    },
  });

  if (!category) {
    throw new Error("Category not found for this profile.");
  }

  await prisma.category.delete({
    where: {
      id: category.id,
    },
  });

  revalidatePath(`/profiles/${profileId}`);
  revalidatePath(`/profiles/${profileId}/categories`);
}

export async function editTransaction(
  profileId: string,
  transactionId: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const rawDate = formData.get("date");
  const rawPayee = formData.get("payee");
  const rawAmount = formData.get("amount");
  const rawType = formData.get("type");
  const rawCategoryId = formData.get("categoryId");
  const rawNotes = formData.get("notes");

  if (typeof rawDate !== "string" || rawDate.trim().length === 0) {
    return { success: false, error: "Transaction date is required." };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    return { success: false, error: "Date must be YYYY-MM-DD format." };
  }

  if (typeof rawPayee !== "string") {
    return { success: false, error: "Payee is required." };
  }

  const payee = rawPayee.trim();

  if (payee.length === 0) {
    return { success: false, error: "Payee cannot be empty." };
  }

  if (payee.length > 80) {
    return { success: false, error: "Payee must be 80 characters or fewer." };
  }

  if (typeof rawAmount !== "string") {
    return { success: false, error: "Amount is required." };
  }

  if (rawType !== "outflow" && rawType !== "inflow") {
    return { success: false, error: "Transaction type must be outflow or inflow." };
  }

  let cents: number;
  try {
    cents = parseDollarAmountToCents(rawAmount);
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Invalid amount." };
  }

  const amountCents = rawType === "outflow" ? -cents : cents;

  const categoryId =
    typeof rawCategoryId === "string" && rawCategoryId.trim().length > 0
      ? rawCategoryId
      : null;

  const notes =
    typeof rawNotes === "string" && rawNotes.trim().length > 0
      ? rawNotes.trim()
      : null;

  const rawBudgetMonth = formData.get("assignedBudgetMonth");
  let assignedBudgetYear: number | null = null;
  let assignedBudgetMonth: number | null = null;

  if (typeof rawBudgetMonth === "string" && rawBudgetMonth.includes("-")) {
    const [y, m] = rawBudgetMonth.split("-").map(Number);
    if (y && m && m >= 1 && m <= 12) {
      assignedBudgetYear = y;
      assignedBudgetMonth = m;
    }
  }

  const transaction = await prisma.transaction.findFirst({
    where: {
      id: transactionId,
      profileId,
    },
  });

  if (!transaction) {
    return { success: false, error: "Transaction not found for this profile." };
  }

  if (categoryId) {
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        profileId,
      },
    });

    if (!category) {
      return { success: false, error: "Category not found for this profile." };
    }
  }

  await prisma.transaction.update({
    where: { id: transaction.id },
    data: {
      date: new Date(`${rawDate}T00:00:00Z`),
      payee,
      notes,
      amountCents,
      categoryId,
      assignedBudgetYear,
      assignedBudgetMonth,
    },
  });

  // When a category is assigned, create/update the rule for this payee
  // and bulk-categorize all other uncategorized transactions with the same payee
  if (categoryId) {
    await prisma.categoryRule.upsert({
      where: {
        profileId_payee: { profileId, payee },
      },
      create: { profileId, categoryId, payee },
      update: { categoryId },
    });

    // If this transaction was previously uncategorized, apply the category
    // to all other uncategorized transactions with the same payee
    if (transaction.categoryId === null) {
      await prisma.transaction.updateMany({
        where: {
          profileId,
          payee,
          categoryId: null,
          id: { not: transaction.id },
        },
        data: { categoryId },
      });
    }
  }

  revalidatePath(`/profiles/${profileId}`);
  return { success: true };
}

export async function deleteTransaction(
  profileId: string,
  transactionId: string,
) {
  const transaction = await prisma.transaction.findFirst({
    where: {
      id: transactionId,
      profileId,
    },
  });

  if (!transaction) {
    throw new Error("Transaction not found for this profile.");
  }

  await prisma.transaction.delete({
    where: {
      id: transaction.id,
    },
  });

  revalidatePath(`/profiles/${profileId}`);
}

export async function createRecurring(
  profileId: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const rawPayee = formData.get("payee");
  const rawAmount = formData.get("amount");
  const rawType = formData.get("type");
  const rawDay = formData.get("dayOfMonth");
  const rawCategoryId = formData.get("categoryId");
  const rawNotes = formData.get("notes");

  if (typeof rawPayee !== "string" || rawPayee.trim().length === 0) {
    return { success: false, error: "Payee is required." };
  }

  const payee = rawPayee.trim();

  if (payee.length > 80) {
    return { success: false, error: "Payee must be 80 characters or fewer." };
  }

  if (typeof rawAmount !== "string") {
    return { success: false, error: "Amount is required." };
  }

  if (rawType !== "outflow" && rawType !== "inflow") {
    return { success: false, error: "Type must be outflow or inflow." };
  }

  let cents: number;
  try {
    cents = parseDollarAmountToCents(rawAmount);
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Invalid amount." };
  }

  const amountCents = rawType === "outflow" ? -cents : cents;

  if (typeof rawDay !== "string") {
    return { success: false, error: "Day of month is required." };
  }

  const dayOfMonth = parseInt(rawDay, 10);
  if (isNaN(dayOfMonth) || dayOfMonth < 1 || dayOfMonth > 31) {
    return { success: false, error: "Day must be between 1 and 31." };
  }

  const categoryId =
    typeof rawCategoryId === "string" && rawCategoryId.trim().length > 0
      ? rawCategoryId
      : null;

  const notes =
    typeof rawNotes === "string" && rawNotes.trim().length > 0
      ? rawNotes.trim()
      : null;

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
  });

  if (!profile) {
    return { success: false, error: "Profile not found." };
  }

  await prisma.recurringTransaction.create({
    data: {
      profileId,
      payee,
      amountCents,
      dayOfMonth,
      categoryId,
      notes,
    },
  });

  revalidatePath(`/profiles/${profileId}`);
  revalidatePath(`/profiles/${profileId}/recurring`);

  if (formData.get("_modal") === "1") {
    return { success: true, error: undefined };
  }

  redirect(profilePath(profileId, formData));
}

export async function splitTransaction(
  profileId: string,
  transactionId: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const rawLines = formData.get("lines");

  if (typeof rawLines !== "string") {
    return { success: false, error: "Split lines data is required." };
  }

  let lines: { categoryId: string; amountCents: number }[];
  try {
    lines = JSON.parse(rawLines);
  } catch {
    return { success: false, error: "Invalid split lines data." };
  }

  if (!Array.isArray(lines) || lines.length < 2) {
    return { success: false, error: "At least two split lines are required." };
  }

  for (const line of lines) {
    if (!line.categoryId || typeof line.categoryId !== "string") {
      return { success: false, error: "Each split line must have a category." };
    }
    if (typeof line.amountCents !== "number" || line.amountCents <= 0) {
      return { success: false, error: "Each split line must have a positive amount." };
    }
  }

  const transaction = await prisma.transaction.findFirst({
    where: { id: transactionId, profileId },
  });

  if (!transaction) {
    return { success: false, error: "Transaction not found for this profile." };
  }

  const totalSplitCents = lines.reduce((sum, l) => sum + l.amountCents, 0);
  const transactionAbsCents = Math.abs(transaction.amountCents);

  if (totalSplitCents !== transactionAbsCents) {
    return {
      success: false,
      error: `Split amounts must sum to the transaction total. Expected ${transactionAbsCents} cents, got ${totalSplitCents} cents.`,
    };
  }

  // Verify all categories belong to this profile
  const categoryIds = lines.map((l) => l.categoryId);
  const categories = await prisma.category.findMany({
    where: { id: { in: categoryIds }, profileId },
  });

  if (categories.length !== new Set(categoryIds).size) {
    return { success: false, error: "One or more categories not found for this profile." };
  }

  await prisma.$transaction(async (tx) => {
    // Delete existing split lines if re-splitting
    await tx.splitLine.deleteMany({ where: { transactionId } });

    // Create new split lines
    await tx.splitLine.createMany({
      data: lines.map((line) => ({
        transactionId,
        categoryId: line.categoryId,
        amountCents: line.amountCents,
      })),
    });

    // Clear the transaction's direct category
    await tx.transaction.update({
      where: { id: transactionId },
      data: { categoryId: null },
    });
  });

  revalidatePath(`/profiles/${profileId}`);
  return { success: true };
}

export async function unsplitTransaction(
  profileId: string,
  transactionId: string,
) {
  const transaction = await prisma.transaction.findFirst({
    where: { id: transactionId, profileId },
    include: { splitLines: true },
  });

  if (!transaction) {
    throw new Error("Transaction not found for this profile.");
  }

  if (transaction.splitLines.length === 0) {
    throw new Error("Transaction is not split.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.splitLine.deleteMany({ where: { transactionId } });
  });

  revalidatePath(`/profiles/${profileId}`);
}

export async function deleteRecurring(
  profileId: string,
  recurringId: string,
  deleteGenerated: boolean,
) {
  const recurring = await prisma.recurringTransaction.findFirst({
    where: { id: recurringId, profileId },
  });

  if (!recurring) {
    throw new Error("Recurring transaction not found.");
  }

  if (deleteGenerated) {
    await prisma.transaction.deleteMany({
      where: { recurringTransactionId: recurring.id, profileId },
    });
  }

  await prisma.recurringTransaction.delete({
    where: { id: recurring.id },
  });

  revalidatePath(`/profiles/${profileId}`);
  revalidatePath(`/profiles/${profileId}/recurring`);
}
