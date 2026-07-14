import React, { useEffect, useState } from "react";
import NavRail from "./components/NavRail.jsx";
import TopBar from "./components/TopBar.jsx";
import QuickAddGoalModal from "./components/QuickAddGoalModal.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import CalendarPage from "./pages/Calendar.jsx";
import Goals from "./pages/Goals.jsx";
import Notes from "./pages/Notes.jsx";
import Roadmap from "./pages/Roadmap.jsx";
import Analytics from "./pages/Analytics.jsx";
import Tracker from "./pages/Tracker.jsx";
import Settings from "./pages/Settings.jsx";
import { on } from "./utils/eventBus.js";

const PAGES = {
  dashboard: Dashboard,
  calendar: CalendarPage,
  goals: Goals,
  notes: Notes,
  roadmap: Roadmap,
  analytics: Analytics,
  tracker: Tracker,
  settings: Settings
};

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddDate, setQuickAddDate] = useState(null);
  const ActivePageComponent = PAGES[activePage];

  // Any page can trigger the shared Quick Add sheet by emitting
  // "ui:quickadd:open" (optionally with { date }), e.g. Dashboard's
  // "Add Goal" button, TopBar's "+", or a clicked Calendar day.
  useEffect(
    () =>
      on("ui:quickadd:open", (detail) => {
        setQuickAddDate(detail?.date || null);
        setQuickAddOpen(true);
      }),
    []
  );

  return (
    <div className="relative flex h-screen w-screen overflow-hidden bg-bg text-ink">
      <NavRail activePage={activePage} onNavigate={setActivePage} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar activePage={activePage} onQuickAdd={() => setQuickAddOpen(true)} />
        <main className="min-h-0 flex-1 overflow-y-auto">
          <ActivePageComponent />
        </main>
      </div>
      <QuickAddGoalModal
        open={quickAddOpen}
        initialDate={quickAddDate}
        onClose={() => setQuickAddOpen(false)}
      />
    </div>
  );
}
