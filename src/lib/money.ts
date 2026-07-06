export function formatCents(amountCents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amountCents / 100);
}

export function formatAmountForInput(amountCents: number) {
  const sign = amountCents < 0 ? "-" : "";
  const abs = Math.abs(amountCents);
  const dollars = Math.trunc(abs / 100);
  const cents = abs % 100;
  return `${sign}${dollars}.${cents.toString().padStart(2, "0")}`;
}

const MAX_AMOUNT_CENTS = 99_999_999;

export function parseDollarAmountToCents(value: string) {
  const trimmed = value.trim();

  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    throw new Error("Amount must look like 12, 12.3, or 12.34.");
  }

  const [dollarsPart, centsPart = ""] = trimmed.split(".");
  const dollars = Number.parseInt(dollarsPart, 10);
  const cents = Number.parseInt(centsPart.padEnd(2, "0"), 10);
  const totalCents = dollars * 100 + cents;

  if (totalCents > MAX_AMOUNT_CENTS) {
    throw new Error("Amount cannot exceed $999,999.99.");
  }

  return totalCents;
}
