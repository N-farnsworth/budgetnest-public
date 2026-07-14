"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";

interface MonthPillProps {
  year: number;
  month: number;
}

export function MonthPill({ year, month }: MonthPillProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const label = new Date(year, month - 1).toLocaleString("default", {
    month: "long",
  });

  function navigate(direction: -1 | 1) {
    let newMonth = month + direction;
    let newYear = year;

    if (newMonth < 1) {
      newMonth = 12;
      newYear -= 1;
    } else if (newMonth > 12) {
      newMonth = 1;
      newYear += 1;
    }

    const params = new URLSearchParams(searchParams.toString());
    params.set("year", String(newYear));
    params.set("month", String(newMonth));
    router.push(`?${params.toString()}`);
  }

  return (
    <div className="sticky top-0 z-10 backdrop-blur-sm bg-[#f0ebe0]/80 py-3">
      <div className="max-w-fit mx-auto flex items-center gap-3 rounded-full bg-white border border-stone-200 px-4 py-2 shadow-sm">
        <button
          onClick={() => navigate(-1)}
          aria-label="Previous month"
          className="text-stone-500 hover:text-stone-800 hover:bg-stone-100 active:scale-90 rounded-full p-1 transition-all duration-150"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-5 h-5"
          >
            <path
              fillRule="evenodd"
              d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z"
              clipRule="evenodd"
            />
          </svg>
        </button>

        <motion.span
          key={month + "-" + year}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="text-sm font-heading text-stone-700 select-none"
        >
          {label} {year}
        </motion.span>

        <button
          onClick={() => navigate(1)}
          aria-label="Next month"
          className="text-stone-500 hover:text-stone-800 hover:bg-stone-100 active:scale-90 rounded-full p-1 transition-all duration-150"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="w-5 h-5"
          >
            <path
              fillRule="evenodd"
              d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
