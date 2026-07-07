import { NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid";
import { prisma } from "@/lib/prisma";
import { encrypt } from "@/lib/crypto";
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

  const body = await request.json();
  const { public_token } = body;

  if (!public_token || typeof public_token !== "string") {
    return NextResponse.json(
      { error: "public_token is required" },
      { status: 400 }
    );
  }

  const exchangeResponse = await plaidClient.itemPublicTokenExchange({
    public_token,
  });

  const { access_token, item_id } = exchangeResponse.data;

  const institutionId = body.institution?.institution_id ?? null;
  const institutionName = body.institution?.name ?? null;

  await prisma.plaidItem.create({
    data: {
      profileId,
      accessToken: encrypt(access_token),
      itemId: item_id,
      institutionId,
      institutionName,
    },
  });

  return NextResponse.json({ success: true, itemId: item_id });
}
