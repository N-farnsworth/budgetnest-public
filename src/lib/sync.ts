import { plaidClient } from "@/lib/plaid";
import { prisma } from "@/lib/prisma";
import { decrypt } from "@/lib/crypto";
import type { Transaction as PlaidTransaction, RemovedTransaction } from "plaid";
import type { PlaidItem } from "@/generated/prisma/client";

export interface SyncResult {
  added: number;
  modified: number;
  removed: number;
}

/**
 * Sync transactions for a single PlaidItem.
 * Decrypts the access token, calls transactionsSync in a cursor loop,
 * upserts/removes transactions, and updates the cursor.
 */
export async function syncPlaidItem(
  plaidItem: PlaidItem,
  profileId: string
): Promise<SyncResult> {
  // Load payee aliases and category rules for this profile
  const rules = await prisma.categoryRule.findMany({
    where: { profileId },
  });
  const ruleMap = new Map(rules.map((r) => [r.payee, r.categoryId]));

  const aliases = await prisma.payeeAlias.findMany({
    where: { profileId },
  });
  const aliasMap = new Map(aliases.map((a) => [a.rawPayee, a.displayName]));

  const accessToken = decrypt(plaidItem.accessToken);
  let cursor = plaidItem.cursor;
  let hasMore = true;

  let totalAdded = 0;
  let totalModified = 0;
  let totalRemoved = 0;

  while (hasMore) {
    const response = await plaidClient.transactionsSync({
      access_token: accessToken,
      cursor: cursor ?? undefined,
    });

    const { added, modified, removed, next_cursor, has_more } = response.data;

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
    where: { id: plaidItem.id },
    data: { cursor },
  });

  return { added: totalAdded, modified: totalModified, removed: totalRemoved };
}

function isTransferTransaction(txn: PlaidTransaction): boolean {
  const primary = txn.personal_finance_category?.primary;
  if (primary && primary.startsWith("TRANSFER")) {
    return true;
  }
  return false;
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
  const isTransfer = isTransferTransaction(txn);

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
      isTransfer,
      source: "plaid",
      categoryId,
    },
    update: {
      date: new Date(txn.date),
      payee,
      amountCents,
      pending: txn.pending,
      isTransfer,
    },
  });
}

async function removeTransaction(txn: RemovedTransaction) {
  if (!txn.transaction_id) return;

  await prisma.transaction.deleteMany({
    where: { plaidTransactionId: txn.transaction_id },
  });
}
