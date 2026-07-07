import { NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const { profileId } = await params;

  const profile = await prisma.profile.findUnique({
    where: { id: profileId },
  });

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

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
      accessToken: access_token,
      itemId: item_id,
      institutionId,
      institutionName,
    },
  });

  return NextResponse.json({ success: true, itemId: item_id });
}
