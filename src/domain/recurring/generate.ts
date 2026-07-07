import { prisma } from "@/lib/prisma";

export async function generateRecurringTransactions(
  profileId: string,
  year: number,
  month: number
) {
  const recurring = await prisma.recurringTransaction.findMany({
    where: { profileId, active: true },
  });

  if (recurring.length === 0) return 0;

  const existing = await prisma.transaction.findMany({
    where: {
      profileId,
      recurringTransactionId: { in: recurring.map((r) => r.id) },
      date: {
        gte: new Date(Date.UTC(year, month - 1, 1)),
        lt: new Date(Date.UTC(year, month, 1)),
      },
    },
    select: { recurringTransactionId: true },
  });

  const alreadyGenerated = new Set(
    existing.map((e) => e.recurringTransactionId)
  );

  let created = 0;

  for (const r of recurring) {
    if (alreadyGenerated.has(r.id)) continue;

    const day = Math.min(r.dayOfMonth, daysInMonth(year, month));
    const date = new Date(Date.UTC(year, month - 1, day));

    await prisma.transaction.create({
      data: {
        profileId,
        categoryId: r.categoryId,
        recurringTransactionId: r.id,
        date,
        payee: r.payee,
        notes: r.notes,
        amountCents: r.amountCents,
        source: "recurring",
      },
    });

    created++;
  }

  return created;
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}
