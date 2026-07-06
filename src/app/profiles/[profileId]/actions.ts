"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseMonthNumber, parseYearNumber } from "@/lib/form-parsing";
import { parseDollarAmountToCents } from "@/lib/money";

export async function createCategory(profileId: string, formData: FormData) {
  const rawName = formData.get("name");
  const rawGroupName = formData.get("groupName");

  if (typeof rawName !== "string") {
    throw new Error("Category name is required.");
  }

  const name = rawName.trim();

  if (name.length === 0) {
    throw new Error("Category name cannot be empty.");
  }

  if (name.length > 40) {
    throw new Error("Category name must be 40 characters or fewer.");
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
    throw new Error("Profile not found.");
  }

  const existingCategory = await prisma.category.findFirst({
    where: {
      profileId,
      name,
    },
  });

  if (existingCategory) {
    throw new Error(`A category named "${name}" already exists.`);
  }

  await prisma.category.create({
    data: {
      profileId,
      name,
      groupName,
    },
  });

  revalidatePath(`/profiles/${profileId}`);
  redirect(`/profiles/${profileId}`);
}

export async function createTransaction(profileId: string, formData: FormData) {
  const rawDate = formData.get("date");
  const rawPayee = formData.get("payee");
  const rawAmount = formData.get("amount");
  const rawType = formData.get("type");
  const rawCategoryId = formData.get("categoryId");
  const rawNotes = formData.get("notes");

  if (typeof rawDate !== "string" || rawDate.trim().length === 0) {
    throw new Error("Transaction date is required.");
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    throw new Error("Date must be YYYY-MM-DD format.");
  }

  if (typeof rawPayee !== "string") {
    throw new Error("Payee is required.");
  }

  const payee = rawPayee.trim();

  if (payee.length === 0) {
    throw new Error("Payee cannot be empty.");
  }

  if (payee.length > 80) {
    throw new Error("Payee must be 80 characters or fewer.");
  }

  if (typeof rawAmount !== "string") {
    throw new Error("Amount is required.");
  }

  if (rawType !== "outflow" && rawType !== "inflow") {
    throw new Error("Transaction type must be outflow or inflow.");
  }

  const cents = parseDollarAmountToCents(rawAmount);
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
    throw new Error("Profile not found.");
  }

  if (categoryId) {
    const category = await prisma.category.findFirst({
      where: {
        id: categoryId,
        profileId,
      },
    });

    if (!category) {
      throw new Error("Category not found for this profile.");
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
  redirect(`/profiles/${profileId}`);
}

export async function setCategoryPlan(
  profileId: string,
  categoryId: string,
  formData: FormData,
) {
  const rawPlanned = formData.get("planned");
  const year = parseYearNumber(formData.get("year"));
  const month = parseMonthNumber(formData.get("month"));

  if (typeof rawPlanned !== "string") {
    throw new Error("Planned amount is required.");
  }

  const plannedCents = parseDollarAmountToCents(rawPlanned);

  const category = await prisma.category.findFirst({
    where: {
      id: categoryId,
      profileId,
    },
  });

  if (!category) {
    throw new Error("Category not found for this profile.");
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
  redirect(`/profiles/${profileId}`);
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