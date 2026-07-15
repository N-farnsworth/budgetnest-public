import { prisma } from "@/lib/prisma";
import { requireProfileOwnership } from "@/lib/require-session";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ profileId: string }> },
) {
  const { profileId } = await params;

  const auth = await requireProfileOwnership(profileId);
  if ("error" in auth) return auth.error;

  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth() + 1;

  const months: { year: number; month: number; start: Date; end: Date }[] = [];
  for (let i = 5; i >= 0; i--) {
    let m = currentMonth - i;
    let y = currentYear;
    while (m <= 0) {
      m += 12;
      y--;
    }
    months.push({
      year: y,
      month: m,
      start: new Date(Date.UTC(y, m - 1, 1)),
      end: new Date(Date.UTC(y, m, 1)),
    });
  }

  const sixMonthsAgo = months[0].start;

  const transactions = await prisma.transaction.findMany({
    where: {
      profileId,
      date: { gte: sixMonthsAgo },
      amountCents: { lt: 0 },
      isTransfer: false,
    },
    select: {
      date: true,
      amountCents: true,
    },
  });

  const result = months.map(({ year, month, start, end }) => {
    const spentCents = transactions
      .filter((t) => {
        const d = new Date(t.date).getTime();
        return d >= start.getTime() && d < end.getTime();
      })
      .reduce((sum, t) => sum + Math.abs(t.amountCents), 0);

    return { year, month, spentCents };
  });

  return Response.json(result);
}
