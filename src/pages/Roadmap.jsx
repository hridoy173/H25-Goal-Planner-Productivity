import React, { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { getRoadmaps } from "../services/roadmaps.js";
import { on } from "../utils/eventBus.js";
import RoadmapCard from "../components/RoadmapCard.jsx";
import NewRoadmapModal from "../components/NewRoadmapModal.jsx";
import RoadmapDetailPanel from "../components/RoadmapDetailPanel.jsx";

export default function Roadmap() {
  const [roadmaps, setRoadmaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [openRoadmapId, setOpenRoadmapId] = useState(null);

  const refresh = useCallback(async () => {
    const all = await getRoadmaps();
    setRoadmaps(all);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    return on("roadmaps:changed", refresh);
  }, [refresh]);

  return (
    <div className="relative flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {loading ? (
          <p className="text-center text-xs text-inkMuted">Loading...</p>
        ) : roadmaps.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-3 py-6 text-center text-[12px] text-inkMuted">
            No roadmaps yet. Tap + to start one, e.g. "Become Full Stack
            Developer".
          </div>
        ) : (
          <div className="flex flex-col gap-2 pb-16">
            {roadmaps.map((r) => (
              <RoadmapCard key={r.id} roadmap={r} onClick={() => setOpenRoadmapId(r.id)} />
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setCreating(true)}
        title="Add roadmap"
        className="absolute bottom-4 right-4 z-30 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-soft active:scale-95"
      >
        <Plus size={20} strokeWidth={2.5} />
      </button>

      <NewRoadmapModal
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(id) => setOpenRoadmapId(id)}
      />
      <RoadmapDetailPanel roadmapId={openRoadmapId} onClose={() => setOpenRoadmapId(null)} />
    </div>
  );
}
