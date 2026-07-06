export function formatCents(amountCents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amountCents / 100);
}

export function formatAmountForInput(amountCents: number) {
  return (amountCents / 100).toFixed(2);
}

export function parseDollarAmountToCents(value: string) {
  const trimmed = value.trim();

  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    throw new Error("Amount must look like 12, 12.3, or 12.34.");
  }

  const [dollarsPart, centsPart = ""] = trimmed.split(".");
  const dollars = Number.parseInt(dollarsPart, 10);
  const cents = Number.parseInt(centsPart.padEnd(2, "0"), 10);

  return dollars * 100 + cents;
}