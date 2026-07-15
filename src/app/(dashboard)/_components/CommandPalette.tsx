"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { modalOverlay, modalContent } from "@/lib/motion-variants";

const NAV_COMMANDS = [
  { label: "Home", path: "" },
  { label: "Transactions", path: "/transactions" },
  { label: "Uncategorized", path: "/uncategorized" },
  { label: "Reports", path: "/reports" },
  { label: "Payees", path: "/payees" },
  { label: "Categories", path: "/categories" },
  { label: "Recurring", path: "/recurring" },
  { label: "Settings", path: "/settings" },
] as const;

function extractProfileId(pathname: string): string | null {
  const match = pathname.match(/^\/profiles\/([^/]+)/);
  return match ? match[1] : null;
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const pathname = usePathname();
  const router = useRouter();
  const profileId = extractProfileId(pathname);

  const filtered = NAV_COMMANDS.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase())
  );

  const navigate = useCallback(
    (path: string) => {
      if (!profileId) return;
      router.push(`/profiles/${profileId}${path}`);
      setOpen(false);
    },
    [profileId, router]
  );

  // Global "/" listener
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "/" && !open) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if ((e.target as HTMLElement)?.isContentEditable) return;
        e.preventDefault();
        setOpen(true);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  // Reset state on open
  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  // Clamp selectedIndex when filtered list changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Keyboard navigation inside palette
  function handleInputKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        navigate(filtered[selectedIndex].path);
      }
    }
  }

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            variants={modalOverlay}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={() => setOpen(false)}
          />
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] pointer-events-none">
            <motion.div
              className="pointer-events-auto w-full max-w-md mx-4 bg-white rounded-2xl shadow-xl overflow-hidden"
              variants={modalContent}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <div className="p-4 border-b border-gray-100">
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Navigate to..."
                  className="w-full text-sm outline-none placeholder:text-gray-400"
                />
              </div>
              <ul className="max-h-64 overflow-y-auto py-2">
                {filtered.map((item, i) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => navigate(item.path)}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                        i === selectedIndex
                          ? "bg-[#f0ebe0] text-gray-900"
                          : "text-gray-700 hover:bg-[#f0ebe0]"
                      }`}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
                {filtered.length === 0 && (
                  <li className="px-4 py-2 text-sm text-gray-400">
                    No results
                  </li>
                )}
              </ul>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
