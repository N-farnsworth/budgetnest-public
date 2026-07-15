"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { ActionResult } from "@/lib/action-result";

export async function categorizeTransaction(
  profileId: string,
  transactionId: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const rawCategoryId = formData.get("categoryId");

  if (typeof rawCategoryId !== "string" || rawCategoryId.trim().length === 0) {
    return { success: false, error: "Please select a category." };
  }

  const categoryId = rawCategoryId.trim();

  const transaction = await prisma.transaction.findFirst({
    where: { id: transactionId, profileId },
  });

  if (!transaction) {
    return { success: false, error: "Transaction not found." };
  }

  const category = await prisma.category.findFirst({
    where: { id: categoryId, profileId },
  });

  if (!category) {
    return { success: false, error: "Category not found for this profile." };
  }

  await prisma.transaction.update({
    where: { id: transaction.id },
    data: { categoryId },
  });

  await prisma.categoryRule.upsert({
    where: {
      profileId_payee: { profileId, payee: transaction.payee },
    },
    create: { profileId, categoryId, payee: transaction.payee },
    update: { categoryId },
  });

  revalidatePath(`/profiles/${profileId}/uncategorized`);
  revalidatePath(`/profiles/${profileId}`);
  return { success: true };
}

export async function quickCategorize(
  profileId: string,
  transactionId: string,
  categoryId: string,
): Promise<ActionResult> {
  const transaction = await prisma.transaction.findFirst({
    where: { id: transactionId, profileId },
  });

  if (!transaction) {
    return { success: false, error: "Transaction not found." };
  }

  const category = await prisma.category.findFirst({
    where: { id: categoryId, profileId },
  });

  if (!category) {
    return { success: false, error: "Category not found for this profile." };
  }

  await prisma.transaction.update({
    where: { id: transaction.id },
    data: { categoryId },
  });

  await prisma.categoryRule.upsert({
    where: {
      profileId_payee: { profileId, payee: transaction.payee },
    },
    create: { profileId, categoryId, payee: transaction.payee },
    update: { categoryId },
  });

  revalidatePath(`/profiles/${profileId}/uncategorized`);
  revalidatePath(`/profiles/${profileId}`);
  return { success: true };
}
