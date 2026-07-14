import React from "react";
import { Plus, Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";

const PAGE_TITLES = {
  dashboard: "Dashboard",
  calendar: "Calendar",
  goals: "Goals",
  notes: "Notes",
  roadmap: "Roadmap",
  analytics: "Analytics",
  tracker: "Social Tracker",
  settings: "Settings"
};

export default function TopBar({ activePage, onQuickAdd }) {
  const { darkMode, toggleDarkMode } = useTheme();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-surface/80 px-4 backdrop-blur-xs">
      <h1 className="font-display text-[15px] font-semibold tracking-tight text-ink">
        {PAGE_TITLES[activePage] ?? "H25"}
      </h1>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onQuickAdd}
          title="Quick add goal"
          className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-white shadow-soft transition-transform active:scale-95"
        >
          <Plus size={16} strokeWidth={2.5} />
        </button>
        <button
          type="button"
          onClick={toggleDarkMode}
          title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          className="flex h-8 w-8 items-center justify-center rounded-xl text-inkMuted transition-colors hover:bg-surfaceAlt hover:text-ink"
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
    </header>
  );
}
