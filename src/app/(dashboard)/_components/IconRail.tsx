"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { railExpand } from "@/lib/motion-variants";
import { logout } from "@/app/(auth)/actions";
import ThemeToggle from "./ThemeToggle";

interface IconRailProps {
  uncategorizedCount?: number;
}

function extractProfileId(pathname: string): string | null {
  const match = pathname.match(/^\/profiles\/([^/]+)/);
  return match ? match[1] : null;
}

const NAV_ITEMS = [
  { label: "Home", path: "", icon: HomeSvg },
  { label: "Transactions", path: "/transactions", icon: TransactionsSvg },
  { label: "Uncategorized", path: "/uncategorized", icon: UncategorizedSvg },
  { label: "Reports", path: "/reports", icon: ReportsSvg },
  { label: "Payees", path: "/payees", icon: PayeesSvg },
  { label: "Categories", path: "/categories", icon: CategoriesSvg },
  { label: "Recurring", path: "/recurring", icon: RecurringSvg },
] as const;

function HomeSvg() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function TransactionsSvg() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

function UncategorizedSvg() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function ReportsSvg() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

function PayeesSvg() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function CategoriesSvg() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  );
}

function RecurringSvg() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10" />
      <path d="M20.49 15a9 9 0 0 1-14.85 3.36L1 14" />
    </svg>
  );
}

function SettingsSvg() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

function LogoutSvg() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

function HamburgerSvg() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

export default function IconRail({ uncategorizedCount }: IconRailProps) {
  const pathname = usePathname();
  const profileId = extractProfileId(pathname);
  const [hovered, setHovered] = useState(false);
  const [canHover, setCanHover] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [uncatCount, setUncatCount] = useState(0);

  useEffect(() => {
    if (!profileId) return;
    let cancelled = false;
    fetch(`/api/uncategorized-count/${profileId}`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (!cancelled && data) setUncatCount(data.count);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [profileId, pathname]);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover)");
    setCanHover(mq.matches);
    const handler = (e: MediaQueryListEvent) => setCanHover(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Auto-close mobile menu on pathname change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  function isActive(itemPath: string): boolean {
    if (!profileId) return false;
    const full = `/profiles/${profileId}${itemPath}`;
    if (itemPath === "") return pathname === full;
    return pathname.startsWith(full);
  }

  function navHref(itemPath: string): string {
    if (!profileId) return "/";
    return `/profiles/${profileId}${itemPath}`;
  }

  const expanded = canHover && hovered;

  return (
    <>
      {/* Desktop rail */}
      <motion.aside
        className="hidden md:flex flex-col h-screen fixed left-0 top-0 items-center bg-[#8a956b] py-4 gap-1 z-20"
        initial={{ width: 44 }}
        animate={{ width: expanded ? 160 : 44 }}
        transition={railExpand}
        onMouseEnter={() => canHover && setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Logo */}
        <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-white font-heading text-sm mb-2 shrink-0">
          B
        </div>

        {/* Nav links */}
        <nav className="flex flex-col gap-1 w-full px-1.5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.path);
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={navHref(item.path)}
                className={`relative w-full h-8 rounded-lg flex items-center gap-2 px-1.5 text-white active:scale-95 transition-all duration-100 ${
                  active ? "bg-white/20" : "hover:bg-white/10"
                }`}
              >
                <span className="w-5 h-5 shrink-0 flex items-center justify-center">
                  <Icon />
                </span>
                {item.label === "Uncategorized" && uncatCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] bg-red-400 text-white text-[9px] rounded-full flex items-center justify-center px-0.5">
                    {uncatCount > 99 ? "99+" : uncatCount}
                  </span>
                )}
                <AnimatePresence>
                  {expanded && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="text-sm text-white/80 whitespace-nowrap overflow-hidden"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className="mt-auto flex flex-col gap-1 w-full px-1.5">
          <ThemeToggle />

          <Link
            href={navHref("/settings")}
            className={`w-full h-8 rounded-lg flex items-center gap-2 px-1.5 text-white active:scale-95 transition-all duration-100 ${
              isActive("/settings") ? "bg-white/20" : "hover:bg-white/10"
            }`}
          >
            <span className="w-5 h-5 shrink-0 flex items-center justify-center">
              <SettingsSvg />
            </span>
            <AnimatePresence>
              {expanded && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="text-sm text-white/80 whitespace-nowrap overflow-hidden"
                >
                  Settings
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          <form action={logout}>
            <button
              type="submit"
              className="w-full h-8 rounded-lg flex items-center gap-2 px-1.5 text-white hover:bg-white/10 transition-colors"
            >
              <span className="w-5 h-5 shrink-0 flex items-center justify-center">
                <LogoutSvg />
              </span>
              <AnimatePresence>
                {expanded && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="text-sm text-white/80 whitespace-nowrap overflow-hidden"
                  >
                    Logout
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </form>
        </div>
      </motion.aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-12 bg-[#8a956b] flex items-center justify-between px-4 z-20">
        <span className="text-white font-semibold text-sm">BudgetNest</span>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="text-white"
          aria-label="Open menu"
        >
          <HamburgerSvg />
        </button>
      </div>

      {/* Mobile slide-out overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="md:hidden fixed inset-0 bg-black/40 z-30"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              className="md:hidden fixed top-0 left-0 bottom-0 w-64 bg-[#8a956b] z-40 flex flex-col py-4 px-3"
              initial={{ x: "-100%" }}
              animate={{ x: "0" }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: [0.33, 1, 0.68, 1] }}
            >
              {/* Mobile logo */}
              <div className="flex items-center gap-2 mb-4 px-1">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-white font-heading text-sm">
                  B
                </div>
                <span className="text-white font-semibold">BudgetNest</span>
              </div>

              {/* Mobile nav */}
              <nav className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.path);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={navHref(item.path)}
                      className={`relative h-10 rounded-lg flex items-center gap-3 px-2 text-white active:scale-95 transition-all duration-100 ${
                        active ? "bg-white/20" : "hover:bg-white/10"
                      }`}
                    >
                      <span className="w-5 h-5 shrink-0 flex items-center justify-center">
                        <Icon />
                      </span>
                      <span className="text-sm text-white/90">{item.label}</span>
                      {item.label === "Uncategorized" && uncatCount > 0 && (
                        <span className="min-w-[14px] h-[14px] bg-red-400 text-white text-[9px] rounded-full flex items-center justify-center px-0.5 ml-auto">
                          {uncatCount > 99 ? "99+" : uncatCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* Mobile bottom */}
              <div className="mt-auto flex flex-col gap-1">
                <ThemeToggle />

                <Link
                  href={navHref("/settings")}
                  className={`h-10 rounded-lg flex items-center gap-3 px-2 text-white active:scale-95 transition-all duration-100 ${
                    isActive("/settings") ? "bg-white/20" : "hover:bg-white/10"
                  }`}
                >
                  <span className="w-5 h-5 shrink-0 flex items-center justify-center">
                    <SettingsSvg />
                  </span>
                  <span className="text-sm text-white/90">Settings</span>
                </Link>

                <form action={logout}>
                  <button
                    type="submit"
                    className="w-full h-10 rounded-lg flex items-center gap-3 px-2 text-white hover:bg-white/10 transition-colors"
                  >
                    <span className="w-5 h-5 shrink-0 flex items-center justify-center">
                      <LogoutSvg />
                    </span>
                    <span className="text-sm text-white/90">Logout</span>
                  </button>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
