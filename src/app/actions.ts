"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ActionResult } from "@/lib/action-result";

const DEFAULT_HOUSEHOLD_ID = "default-household";

export async function createProfile(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const rawName = formData.get("name");

  if (typeof rawName !== "string") {
    return { success: false, error: "Profile name is required." };
  }

  const name = rawName.trim();

  if (name.length === 0) {
    return { success: false, error: "Profile name cannot be empty." };
  }

  if (name.length > 40) {
    return { success: false, error: "Profile name must be 40 characters or fewer." };
  }

  const household = await prisma.household.findUnique({
    where: {
      id: DEFAULT_HOUSEHOLD_ID,
    },
  });

  if (!household) {
    return { success: false, error: "Default household does not exist. Run npm run db:seed first." };
  }

  const existingProfile = await prisma.profile.findFirst({
    where: {
      householdId: DEFAULT_HOUSEHOLD_ID,
      name,
    },
  });

  if (existingProfile) {
    return { success: false, error: `A profile named "${name}" already exists.` };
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

export async function renameProfile(
  profileId: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const rawName = formData.get("name");

  if (typeof rawName !== "string") {
    return { success: false, error: "Profile name is required." };
  }

  const name = rawName.trim();

  if (name.length === 0) {
    return { success: false, error: "Profile name cannot be empty." };
  }

  if (name.length > 40) {
    return { success: false, error: "Profile name must be 40 characters or fewer." };
  }

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
  });

  if (!profile) {
    return { success: false, error: "Profile not found." };
  }

  if (profile.name === name) {
    return { success: true };
  }

  const existing = await prisma.profile.findFirst({
    where: {
      householdId: profile.householdId,
      name,
      id: { not: profileId },
    },
  });

  if (existing) {
    return { success: false, error: `A profile named "${name}" already exists.` };
  }

  await prisma.profile.update({
    where: { id: profileId },
    data: { name },
  });

  revalidatePath(`/profiles/${profileId}`);
  revalidatePath(`/profiles/${profileId}/settings`);
  revalidatePath("/");
  return { success: true };
}

export async function deleteProfile(profileId: string) {
  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
  });

  if (!profile) {
    throw new Error("Profile not found.");
  }

  await prisma.profile.delete({
    where: { id: profileId },
  });

  revalidatePath(`/profiles/${profileId}/settings`);
  revalidatePath("/");
  redirect("/");
}
