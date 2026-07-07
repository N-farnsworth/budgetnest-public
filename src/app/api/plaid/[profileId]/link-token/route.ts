import { NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid";
import { requireProfileOwnership } from "@/lib/require-session";
import { checkOrigin } from "@/lib/csrf";
import { CountryCode, Products } from "plaid";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ profileId: string }> }
) {
  const csrf = checkOrigin(request);
  if (csrf) return csrf;

  const { profileId } = await params;

  const auth = await requireProfileOwnership(profileId);
  if ("error" in auth) return auth.error;

  const response = await plaidClient.linkTokenCreate({
    user: { client_user_id: profileId },
    client_name: "BudgetNest",
    products: [Products.Transactions],
    country_codes: [CountryCode.Us],
    language: "en",
  });

  return NextResponse.json({ link_token: response.data.link_token });
}
