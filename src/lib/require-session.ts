import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { logger } from "@/lib/logger";

export async function requireSession() {
  const session = await getSession();
  if (!session.householdId) {
    logger.warn("unauthenticated API access attempt");
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { session };
}

export async function requireProfileOwnership(profileId: string) {
  const auth = await requireSession();
  if ("error" in auth) return auth;

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
  });

  if (!profile || profile.householdId !== auth.session.householdId) {
    logger.warn({ profileId, householdId: auth.session.householdId }, "profile ownership mismatch");
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { session: auth.session, profile };
}
