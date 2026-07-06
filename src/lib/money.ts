export function formatCents(amountCents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amountCents / 100);
}

export function formatAmountForInput(amountCents: number) {
  return (amountCents / 100).toFixed(2);
}