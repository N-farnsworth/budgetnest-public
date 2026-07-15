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

  const count = await prisma.transaction.count({
    where: {
      profileId,
      categoryId: null,
      splitLines: { none: {} },
    },
  });

  return NextResponse.json({ count });
}
