import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { syncPlaidItem } from "@/lib/sync";

// Cron-triggered endpoint to sync all profiles' Plaid transactions.
// Protected by Bearer token (SYNC_SECRET env var), not session cookies.
//
// Example cron setup (every 4 hours):
// 0 */4 * * * curl -X POST http://localhost:3000/api/sync-all -H "Authorization: Bearer YOUR_SYNC_SECRET"

export async function POST(request: Request) {
  const syncSecret = process.env.SYNC_SECRET;

  if (!syncSecret) {
    return NextResponse.json(
      { error: "Auto-sync is not configured. Set SYNC_SECRET env var to enable." },
      { status: 501 }
    );
  }

  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  if (token !== syncSecret) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const plaidItems = await prisma.plaidItem.findMany();

  let totalSynced = 0;
  const errors: string[] = [];

  for (const item of plaidItems) {
    try {
      await syncPlaidItem(item, item.profileId);
      totalSynced++;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unknown error";
      errors.push(
        `PlaidItem ${item.id} (${item.institutionName ?? item.itemId}): ${message}`
      );
    }
  }

  return NextResponse.json({ synced: totalSynced, errors });
}
