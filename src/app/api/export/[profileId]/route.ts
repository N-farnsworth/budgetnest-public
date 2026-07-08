import { prisma } from "@/lib/prisma";
import { requireProfileOwnership } from "@/lib/require-session";
import { checkOrigin } from "@/lib/csrf";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ profileId: string }> },
) {
  const { profileId } = await params;

  const auth = await requireProfileOwnership(profileId);
  if ("error" in auth) return auth.error;

  const url = new URL(request.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");

  const where: any = { profileId };
  if (from || to) {
    where.date = {};
    if (from) where.date.gte = new Date(`${from}T00:00:00Z`);
    if (to) where.date.lte = new Date(`${to}T23:59:59Z`);
  }

  const transactions = await prisma.transaction.findMany({
    where,
    orderBy: { date: "desc" },
    include: { category: true },
  });

  const header = "Date,Payee,Amount,Category,Source,Notes";
  const rows = transactions.map((t) => {
    const date = new Date(t.date).toISOString().split("T")[0];
    const payee = csvEscape(t.payee);
    const amount = (t.amountCents / 100).toFixed(2);
    const category = csvEscape(t.category?.name ?? "");
    const source = t.source;
    const notes = csvEscape(t.notes ?? "");
    return `${date},${payee},${amount},${category},${source},${notes}`;
  });

  const csv = [header, ...rows].join("\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="budgetnest-transactions.csv"`,
    },
  });
}

function csvEscape(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
