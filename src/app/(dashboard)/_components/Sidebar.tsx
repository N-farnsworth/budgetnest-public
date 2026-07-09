"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/(auth)/actions";

const navLinks = [
  { label: "Budget", href: "" },
  { label: "Transactions", href: "/transactions" },
  { label: "Uncategorized", href: "/uncategorized" },
  { label: "Reports", href: "/reports" },
  { label: "Payees", href: "/payees" },
];

export function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  // Extract profileId from pathname: /profiles/[profileId]/...
  const profileMatch = pathname.match(/^\/profiles\/([^/]+)/);
  const profileId = profileMatch?.[1] ?? "";
  const basePath = profileId ? `/profiles/${profileId}` : "/";

  function isActive(href: string) {
    const full = `${basePath}${href}`;
    if (href === "") {
      return pathname === basePath || pathname === `${basePath}/`;
    }
    return pathname.startsWith(full);
  }

  const navContent = (
    <>
      {/* Brand */}
      <div className="px-6 py-6">
        <h1 className="font-heading text-2xl text-white tracking-wide">
          BudgetNest
        </h1>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 flex flex-col gap-1 px-3">
        {navLinks.map((link) => {
          const active = isActive(link.href);
          return (
            <Link
              key={link.label}
              href={`${basePath}${link.href}`}
              onClick={() => setMobileOpen(false)}
              className={`rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                active
                  ? "bg-sage-dark text-white"
                  : "text-white/70 hover:bg-sage-light/20 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* Logout button at bottom */}
      <div className="px-3 py-6">
        <form action={logout}>
          <button
            type="submit"
            className="w-full rounded-xl px-4 py-3 text-sm font-medium text-white/70 transition-colors hover:bg-sage-dark-light hover:text-white text-left"
          >
            Log out
          </button>
        </form>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="lg:hidden flex items-center justify-between bg-sage-dark px-4 py-3">
        <h1 className="font-heading text-xl text-white">BudgetNest</h1>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="text-white p-2 rounded-lg hover:bg-sage-dark-light"
          aria-label="Toggle navigation"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-6 h-6"
          >
            {mobileOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile slide-out nav */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 bg-sage-dark flex flex-col min-h-screen z-50">
            {navContent}
          </aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 bg-sage-dark flex-col min-h-screen">
        {navContent}
      </aside>
    </>
  );
}
