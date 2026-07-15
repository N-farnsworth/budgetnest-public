import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireProfileOwnership } from "@/lib/require-session";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ profileId: string }> },
) {
  const { profileId } = await params;

  const auth = await requireProfileOwnership(profileId);
  if ("error" in auth) return auth.error;

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
    select: { savingsGoalCents: true },
  });

  return NextResponse.json({ goalCents: profile?.savingsGoalCents ?? null });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ profileId: string }> },
) {
  const { profileId } = await params;

  const auth = await requireProfileOwnership(profileId);
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const goalCents = body.goalCents;

  if (typeof goalCents !== "number" || goalCents < 0 || !Number.isFinite(goalCents)) {
    return NextResponse.json({ error: "goalCents must be a non-negative number" }, { status: 400 });
  }

  const updated = await prisma.profile.update({
    where: { id: profileId },
    data: { savingsGoalCents: Math.round(goalCents) },
  });

  return NextResponse.json({ goalCents: updated.savingsGoalCents });
}
