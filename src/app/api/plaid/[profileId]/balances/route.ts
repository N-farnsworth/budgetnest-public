import { NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid";
import { prisma } from "@/lib/prisma";
import { decrypt } from "@/lib/crypto";
import { requireProfileOwnership } from "@/lib/require-session";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const { profileId } = await params;

  const auth = await requireProfileOwnership(profileId);
  if ("error" in auth) return auth.error;

  const plaidItems = await prisma.plaidItem.findMany({
    where: { profileId },
  });

  if (plaidItems.length === 0) {
    return NextResponse.json([]);
  }

  const accounts: Array<{
    accountId: string;
    name: string;
    officialName: string | null;
    type: string;
    subtype: string | null;
    balanceCurrent: number | null;
    balanceAvailable: number | null;
    institutionName: string | null;
  }> = [];

  for (const item of plaidItems) {
    const accessToken = decrypt(item.accessToken);
    const response = await plaidClient.accountsGet({
      access_token: accessToken,
    });

    for (const account of response.data.accounts) {
      accounts.push({
        accountId: account.account_id,
        name: account.name,
        officialName: account.official_name ?? null,
        type: account.type,
        subtype: account.subtype ?? null,
        balanceCurrent: account.balances.current ?? null,
        balanceAvailable: account.balances.available ?? null,
        institutionName: item.institutionName ?? null,
      });
    }
  }

  return NextResponse.json(accounts);
}
