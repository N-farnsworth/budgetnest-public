"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type MonthNavigatorProps = {
  year: number;
  month: number;
};

function getMonthLabel(year: number, month: number) {
  const date = new Date(Date.UTC(year, month - 1, 1));
  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getPrev(year: number, month: number) {
  return month === 1
    ? { year: year - 1, month: 12 }
    : { year, month: month - 1 };
}

function getNext(year: number, month: number) {
  return month === 12
    ? { year: year + 1, month: 1 }
    : { year, month: month + 1 };
}

export function MonthNavigator({ year, month }: MonthNavigatorProps) {
  const pathname = usePathname();
  const prev = getPrev(year, month);
  const next = getNext(year, month);

  const now = new Date();
  const isCurrentMonth =
    year === now.getUTCFullYear() && month === now.getUTCMonth() + 1;

  return (
    <div className="flex items-center gap-4">
      <Link
        href={`${pathname}?year=${prev.year}&month=${prev.month}`}
        className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:border-slate-500 hover:text-white"
      >
        ←
      </Link>

      <span className="min-w-[10rem] text-center text-lg font-semibold">
        {getMonthLabel(year, month)}
      </span>

      <Link
        href={`${pathname}?year=${next.year}&month=${next.month}`}
        className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition hover:border-slate-500 hover:text-white"
      >
        →
      </Link>

      {!isCurrentMonth && (
        <Link
          href={pathname}
          className="ml-2 text-sm text-emerald-400 hover:text-emerald-300"
        >
          Today
        </Link>
      )}
    </div>
  );
}
