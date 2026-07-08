import { NextResponse } from "next/server";
import { plaidClient } from "@/lib/plaid";
import { prisma } from "@/lib/prisma";
import { decrypt } from "@/lib/crypto";
import { requireProfileOwnership } from "@/lib/require-session";
import { checkOrigin } from "@/lib/csrf";
import type { Transaction as PlaidTransaction, RemovedTransaction } from "plaid";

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

  const rules = await prisma.categoryRule.findMany({
    where: { profileId },
  });
  const ruleMap = new Map(rules.map((r) => [r.payee, r.categoryId]));

  const aliases = await prisma.payeeAlias.findMany({
    where: { profileId },
  });
  const aliasMap = new Map(aliases.map((a) => [a.rawPayee, a.displayName]));

  let totalAdded = 0;
  let totalModified = 0;
  let totalRemoved = 0;

  for (const item of plaidItems) {
    const accessToken = decrypt(item.accessToken);
    let cursor = item.cursor;
    let hasMore = true;

    while (hasMore) {
      const response = await plaidClient.transactionsSync({
        access_token: accessToken,
        cursor: cursor ?? undefined,
      });

      const { added, modified, removed, next_cursor, has_more } =
        response.data;

      for (const txn of added) {
        await upsertTransaction(profileId, txn, ruleMap, aliasMap);
      }
      totalAdded += added.length;

      for (const txn of modified) {
        await upsertTransaction(profileId, txn, ruleMap, aliasMap);
      }
      totalModified += modified.length;

      for (const txn of removed) {
        await removeTransaction(txn);
      }
      totalRemoved += removed.length;

      cursor = next_cursor;
      hasMore = has_more;
    }

    await prisma.plaidItem.update({
      where: { id: item.id },
      data: { cursor },
    });
  }

  return NextResponse.json({
    success: true,
    added: totalAdded,
    modified: totalModified,
    removed: totalRemoved,
  });
}

async function upsertTransaction(
  profileId: string,
  txn: PlaidTransaction,
  ruleMap: Map<string, string>,
  aliasMap: Map<string, string>
) {
  const amountCents = Math.round(-txn.amount * 100);
  const rawPayee = txn.merchant_name ?? txn.name;
  const payee = aliasMap.get(rawPayee) ?? rawPayee;
  const categoryId = ruleMap.get(payee) ?? ruleMap.get(rawPayee) ?? null;

  await prisma.transaction.upsert({
    where: { plaidTransactionId: txn.transaction_id },
    create: {
      profileId,
      plaidTransactionId: txn.transaction_id,
      plaidAccountId: txn.account_id,
      date: new Date(txn.date),
      payee,
      amountCents,
      pending: txn.pending,
      source: "plaid",
      categoryId,
    },
    update: {
      date: new Date(txn.date),
      payee,
      amountCents,
      pending: txn.pending,
    },
  });
}

async function removeTransaction(txn: RemovedTransaction) {
  if (!txn.transaction_id) return;

  await prisma.transaction.deleteMany({
    where: { plaidTransactionId: txn.transaction_id },
  });
}
