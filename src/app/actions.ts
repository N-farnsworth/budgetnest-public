"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

const DEFAULT_HOUSEHOLD_ID = "default-household";

export async function createProfile(formData: FormData) {
  const rawName = formData.get("name");

  if (typeof rawName !== "string") {
    throw new Error("Profile name is required.");
  }

  const name = rawName.trim();

  if (name.length === 0) {
    throw new Error("Profile name cannot be empty.");
  }

  if (name.length > 40) {
    throw new Error("Profile name must be 40 characters or fewer.");
  }

  const household = await prisma.household.findUnique({
    where: {
      id: DEFAULT_HOUSEHOLD_ID,
    },
  });

  if (!household) {
    throw new Error("Default household does not exist. Run npm run db:seed first.");
  }

  const existingProfile = await prisma.profile.findFirst({
    where: {
      householdId: DEFAULT_HOUSEHOLD_ID,
      name,
    },
  });

  if (existingProfile) {
    throw new Error(`A profile named "${name}" already exists.`);
  }

  await prisma.profile.create({
    data: {
      householdId: DEFAULT_HOUSEHOLD_ID,
      name,
    },
  });

  revalidatePath("/");
  redirect("/");
}
