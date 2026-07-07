"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { ActionResult } from "@/lib/action-result";
import { isRateLimited, recordFailedAttempt, clearAttempts } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

const DEFAULT_HOUSEHOLD_ID = "default-household";

export async function setupPassword(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const password = formData.get("password");
  const confirm = formData.get("confirm");
  const householdName = formData.get("householdName");

  if (typeof password !== "string" || password.length < 8) {
    return { success: false, error: "Password must be at least 8 characters." };
  }

  if (password !== confirm) {
    return { success: false, error: "Passwords do not match." };
  }

  const name =
    typeof householdName === "string" && householdName.trim().length > 0
      ? householdName.trim()
      : "My Household";

  const existing = await prisma.household.findUnique({
    where: { id: DEFAULT_HOUSEHOLD_ID },
  });

  if (existing?.passwordHash) {
    return { success: false, error: "Household already has a password set." };
  }

  const passwordHash = await bcrypt.hash(password, 12);

  if (existing) {
    await prisma.household.update({
      where: { id: DEFAULT_HOUSEHOLD_ID },
      data: { passwordHash, name },
    });
  } else {
    await prisma.household.create({
      data: { id: DEFAULT_HOUSEHOLD_ID, name, passwordHash },
    });
  }

  const session = await getSession();
  session.householdId = DEFAULT_HOUSEHOLD_ID;
  session.loggedInAt = Date.now();
  await session.save();

  redirect("/");
}

export async function login(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const headerStore = await headers();
  const ip = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (isRateLimited(ip)) {
    logger.warn({ ip }, "login rate-limited");
    return { success: false, error: "Too many attempts. Try again in 15 minutes." };
  }

  const password = formData.get("password");

  if (typeof password !== "string" || password.length === 0) {
    return { success: false, error: "Password is required." };
  }

  const household = await prisma.household.findUnique({
    where: { id: DEFAULT_HOUSEHOLD_ID },
  });

  if (!household?.passwordHash) {
    redirect("/setup");
  }

  const valid = await bcrypt.compare(password, household.passwordHash);

  if (!valid) {
    recordFailedAttempt(ip);
    logger.warn({ ip }, "login failed");
    return { success: false, error: "Incorrect password." };
  }

  clearAttempts(ip);

  const session = await getSession();
  session.destroy();
  session.householdId = DEFAULT_HOUSEHOLD_ID;
  session.loggedInAt = Date.now();
  await session.save();

  redirect("/");
}

export async function logout() {
  const session = await getSession();
  session.destroy();
  redirect("/login");
}
