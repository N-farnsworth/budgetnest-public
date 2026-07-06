"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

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
