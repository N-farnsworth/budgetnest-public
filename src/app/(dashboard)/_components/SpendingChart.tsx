"use client";

import { useEffect, useState } from "react";

type MonthData = {
  year: number;
  month: number;
  spentCents: number;
};

const MONTH_ABBREVS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function SpendingChart({ profileId }: { profileId: string }) {
  const [data, setData] = useState<MonthData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/spending-trends/${profileId}`)
      .then((res) => res.json())
      .then((json: MonthData[]) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [profileId]);

  if (loading) {
    return <div className="h-48 animate-pulse rounded-xl bg-surface-alt" />;
  }

  if (data.length === 0) {
    return (
      <p className="text-sm text-text-tertiary">No spending data available.</p>
    );
  }

  const maxSpent = Math.max(...data.map((d) => d.spentCents));
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth() + 1;

  return (
    <div className="flex items-end gap-2" style={{ height: "12rem" }}>
      {data.map(({ year, month, spentCents }) => {
        const heightPct = maxSpent > 0 ? (spentCents / maxSpent) * 100 : 0;
        const isCurrent = year === currentYear && month === currentMonth;
        const dollars = (spentCents / 100).toFixed(2);

        return (
          <div
            key={`${year}-${month}`}
            className="flex flex-1 flex-col items-center justify-end h-full"
          >
            <div
              title={`$${dollars}`}
              className="w-full rounded-t-md transition-all"
              style={{
                height: `${heightPct}%`,
                minHeight: spentCents > 0 ? "4px" : "0px",
                backgroundColor: isCurrent ? "#9ba876" : "#8a956b",
              }}
            />
            <span className="mt-2 text-xs text-text-secondary">
              {MONTH_ABBREVS[month - 1]}
            </span>
          </div>
        );
      })}
    </div>
  );
}
