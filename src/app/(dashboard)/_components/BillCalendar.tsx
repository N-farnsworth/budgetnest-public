"use client";

export interface Bill {
  dayOfMonth: number;
  payee: string;
  amountCents: number;
  isPaid: boolean;
}

interface BillCalendarProps {
  bills: Bill[];
  currentDay: number;
}

export function BillCalendar({ bills, currentDay }: BillCalendarProps) {
  const sorted = [...bills].sort((a, b) => a.dayOfMonth - b.dayOfMonth);

  const nextUpcomingIdx = sorted.findIndex(
    (b) => b.dayOfMonth >= currentDay && !b.isPaid,
  );

  return (
    <div className="space-y-1.5">
      {sorted.map((bill, idx) => {
        const isPast = bill.dayOfMonth < currentDay;
        const isNext = idx === nextUpcomingIdx;

        return (
          <div
            key={`${bill.dayOfMonth}-${bill.payee}`}
            className={[
              "flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-all",
              isPast
                ? "text-stone-400"
                : "text-stone-800",
              isNext
                ? "bg-emerald-50 ring-1 ring-emerald-200 animate-pulse"
                : "bg-stone-50",
            ].join(" ")}
          >
            <span className="flex items-center gap-2">
              {isPast && bill.isPaid && (
                <svg
                  className="h-3.5 w-3.5 text-emerald-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              )}
              <span className="font-medium tabular-nums">
                Day {bill.dayOfMonth}
              </span>
              <span className="text-stone-400">&mdash;</span>
              <span>{bill.payee}</span>
            </span>
            <span className="font-medium tabular-nums">
              ${(Math.abs(bill.amountCents) / 100).toFixed(2)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
