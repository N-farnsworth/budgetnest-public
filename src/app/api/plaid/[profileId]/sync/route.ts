import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireProfileOwnership } from "@/lib/require-session";
import { checkOrigin } from "@/lib/csrf";
import { syncPlaidItem } from "@/lib/sync";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const csrf = checkOrigin(request);
  if (csrf) return csrf;

  const { profileId } = await params;

  const auth = await requireProfileOwnership(profileId);
  if ("error" in auth) return auth.error;

  const plaidItems = await prisma.plaidItem.findMany({
    where: { profileId },
  });

  if (plaidItems.length === 0) {
    return NextResponse.json(
      { error: "No linked accounts" },
      { status: 400 }
    );
  }

  let totalAdded = 0;
  let totalModified = 0;
  let totalRemoved = 0;

  for (const item of plaidItems) {
    const result = await syncPlaidItem(item, profileId);
    totalAdded += result.added;
    totalModified += result.modified;
    totalRemoved += result.removed;
  }

  return NextResponse.json({
    success: true,
    added: totalAdded,
    modified: totalModified,
    removed: totalRemoved,
  });
}
