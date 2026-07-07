import { NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid";
import { prisma } from "@/lib/prisma";
import { decrypt } from "@/lib/crypto";
import { requireProfileOwnership } from "@/lib/require-session";
import { checkOrigin } from "@/lib/csrf";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const csrf = checkOrigin(request);
  if (csrf) return csrf;

  const { profileId } = await params;

  const auth = await requireProfileOwnership(profileId);
  if ("error" in auth) return auth.error;

  const { plaidItemId } = await request.json();

  if (!plaidItemId || typeof plaidItemId !== "string") {
    return NextResponse.json(
      { error: "plaidItemId is required" },
      { status: 400 }
    );
  }

  const plaidItem = await prisma.plaidItem.findFirst({
    where: { id: plaidItemId, profileId },
  });

  if (!plaidItem) {
    return NextResponse.json(
      { error: "Plaid item not found" },
      { status: 404 }
    );
  }

  try {
    await plaidClient.itemRemove({ access_token: decrypt(plaidItem.accessToken) });
  } catch {
    // Item may already be removed on Plaid's side — continue with local cleanup
  }

  await prisma.plaidItem.delete({ where: { id: plaidItem.id } });

  return NextResponse.json({ success: true });
}
