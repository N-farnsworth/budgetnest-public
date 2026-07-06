"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

function parseDollarAmountToCents(value: string) {
  const trimmed = value.trim();

  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    throw new Error("Amount must look like 12, 12.3, or 12.34.");
  }

  const [dollarsPart, centsPart = ""] = trimmed.split(".");
  const dollars = Number.parseInt(dollarsPart, 10);
  const cents = Number.parseInt(centsPart.padEnd(2, "0"), 10);

  return dollars * 100 + cents;
}

function parseMonthNumber(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    throw new Error("Month is required.");
  }

  const month = Number.parseInt(value, 10);

  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error("Month must be between 1 and 12.");
  }

  return month;
}

function parseYearNumber(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    throw new Error("Year is required.");
  }

  const year = Number.parseInt(value, 10);

  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new Error("Year must be valid.");
  }

  return year;
}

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
      date: new Date(`${rawDate}T12:00:00`),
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

  const budgetMonth = await prisma.budgetMonth.upsert({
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

  await prisma.budgetLine.upsert({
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

  revalidatePath(`/profiles/${profileId}`);
  redirect(`/profiles/${profileId}`);
}