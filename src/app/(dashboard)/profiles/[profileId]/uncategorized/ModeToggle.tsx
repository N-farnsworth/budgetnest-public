"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type Mode = "quick" | "detailed";

const ModeContext = createContext<{ mode: Mode; setMode: (m: Mode) => void }>({
  mode: "quick",
  setMode: () => {},
});

function ModeToggleProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>("quick");

  return (
    <ModeContext.Provider value={{ mode, setMode }}>
      {children}
    </ModeContext.Provider>
  );
}

function ModeToggleButtons() {
  const { mode, setMode } = useContext(ModeContext);

  return (
    <div className="flex items-center gap-1 rounded-lg border border-border bg-gray-50 p-0.5">
      <button
        type="button"
        onClick={() => setMode("quick")}
        className={`rounded-md px-3 py-1 text-xs font-medium transition ${
          mode === "quick"
            ? "bg-white text-sage shadow-sm"
            : "text-text-tertiary hover:text-text-secondary"
        }`}
      >
        Quick mode
      </button>
      <button
        type="button"
        onClick={() => setMode("detailed")}
        className={`rounded-md px-3 py-1 text-xs font-medium transition ${
          mode === "detailed"
            ? "bg-white text-sage shadow-sm"
            : "text-text-tertiary hover:text-text-secondary"
        }`}
      >
        Detailed mode
      </button>
    </div>
  );
}

function QuickSlot({ children }: { children: ReactNode }) {
  const { mode } = useContext(ModeContext);
  if (mode !== "quick") return null;
  return <>{children}</>;
}

function DetailedSlot({ children }: { children: ReactNode }) {
  const { mode } = useContext(ModeContext);
  if (mode !== "detailed") return null;
  return <>{children}</>;
}

export const ModeToggle = Object.assign(ModeToggleProvider, {
  Buttons: ModeToggleButtons,
  Quick: QuickSlot,
  Detailed: DetailedSlot,
});
