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
    select: { savingsGoalCents: true, savingsGoalCategoryId: true },
  });

  return NextResponse.json({
    goalCents: profile?.savingsGoalCents ?? null,
    categoryId: profile?.savingsGoalCategoryId ?? null,
  });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ profileId: string }> },
) {
  const { profileId } = await params;

  const auth = await requireProfileOwnership(profileId);
  if ("error" in auth) return auth.error;

  const body = await request.json();
  const { goalCents, categoryId } = body;

  if (typeof goalCents !== "number" || goalCents < 0 || !Number.isFinite(goalCents)) {
    return NextResponse.json({ error: "goalCents must be a non-negative number" }, { status: 400 });
  }

  if (!categoryId || typeof categoryId !== "string") {
    return NextResponse.json({ error: "categoryId is required" }, { status: 400 });
  }

  const updated = await prisma.profile.update({
    where: { id: profileId },
    data: {
      savingsGoalCents: Math.round(goalCents),
      savingsGoalCategoryId: categoryId,
    },
  });

  return NextResponse.json({
    goalCents: updated.savingsGoalCents,
    categoryId: updated.savingsGoalCategoryId,
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ profileId: string }> },
) {
  const { profileId } = await params;

  const auth = await requireProfileOwnership(profileId);
  if ("error" in auth) return auth.error;

  await prisma.profile.update({
    where: { id: profileId },
    data: {
      savingsGoalCents: null,
      savingsGoalCategoryId: null,
    },
  });

  return NextResponse.json({ success: true });
}
