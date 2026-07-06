export function parseMonthNumber(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    throw new Error("Month is required.");
  }

  const month = Number.parseInt(value, 10);

  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error("Month must be between 1 and 12.");
  }

  return month;
}

export function parseYearNumber(value: FormDataEntryValue | null) {
  if (typeof value !== "string") {
    throw new Error("Year is required.");
  }

  const year = Number.parseInt(value, 10);

  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new Error("Year must be valid.");
  }

  return year;
}