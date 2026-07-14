import React, { useEffect, useRef, useState } from "react";
import { Download, Upload, Trash2 } from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";
import { getSettings, saveSettings } from "../services/storage.js";
import { exportAllData, importAllData, resetAllData } from "../services/backup.js";
import Toggle from "../components/Toggle.jsx";

export default function Settings() {
  const { darkMode, toggleDarkMode } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [message, setMessage] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    getSettings().then((s) => setNotificationsEnabled(s.notificationsEnabled));
  }, []);

  const flash = (text, tone = "success") => {
    setMessage({ text, tone });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleToggleNotifications = async (value) => {
    setNotificationsEnabled(value);
    await saveSettings({ notificationsEnabled: value });
  };

  const handleBackup = async () => {
    try {
      const data = await exportAllData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `h25-backup-${data.exportedAt.slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      flash("Backup downloaded.");
    } catch (err) {
      flash("Backup failed. See console for details.", "error");
      console.error("[H25] Backup failed:", err);
    }
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file later
    if (!file) return;

    if (
      !window.confirm(
        "Importing will REPLACE all current goals, notes, and roadmaps with the contents of this file. Continue?"
      )
    ) {
      return;
    }

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      await importAllData(data);
      flash("Data imported successfully.");
    } catch (err) {
      flash(err.message || "Import failed - invalid file.", "error");
      console.error("[H25] Import failed:", err);
    }
  };

  const handleReset = async () => {
    if (
      !window.confirm(
        "This will permanently delete ALL goals, notes, and roadmaps. This cannot be undone. Continue?"
      )
    ) {
      return;
    }
    await resetAllData();
    flash("All data cleared.");
  };

  return (
    <div className="flex flex-col gap-5 px-4 py-4">
      <section>
        <SectionLabel>Appearance</SectionLabel>
        <Toggle
          checked={darkMode}
          onChange={toggleDarkMode}
          label="Dark Mode"
          description="Switch between light and dark theme"
        />
      </section>

      <section>
        <SectionLabel>Notifications</SectionLabel>
        <Toggle
          checked={notificationsEnabled}
          onChange={handleToggleNotifications}
          label="Daily Goal Reminders"
          description="Notify me once a day if I have pending goals due"
        />
      </section>

      <section>
        <SectionLabel>Data</SectionLabel>
        <div className="flex flex-col gap-2">
          <ActionRow
            icon={Download}
            label="Backup Data"
            description="Download all goals, notes, and roadmaps as a JSON file"
            onClick={handleBackup}
          />
          <ActionRow
            icon={Upload}
            label="Import Data"
            description="Restore from a previously exported JSON backup"
            onClick={handleImportClick}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportFile}
          />
          <ActionRow
            icon={Trash2}
            label="Reset Data"
            description="Permanently delete all goals, notes, and roadmaps"
            onClick={handleReset}
            danger
          />
        </div>
      </section>

      {message && (
        <p
          className={[
            "rounded-xl px-3 py-2 text-center text-[12px] font-medium",
            message.tone === "error"
              ? "bg-failed/10 text-failed"
              : "bg-success/10 text-success"
          ].join(" ")}
        >
          {message.text}
        </p>
      )}

      <p className="px-1 text-center text-[10px] leading-relaxed text-inkMuted">
        H25 Goal Planner v0.1.0 - all data stays on this device
        (chrome.storage.local), nothing is ever sent to a server.
      </p>
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-inkMuted">
      {children}
    </h3>
  );
}

function ActionRow({ icon: Icon, label, description, onClick, danger }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 rounded-2xl border border-border bg-surface px-3 py-3 text-left shadow-soft transition-colors hover:border-primary/40"
    >
      <span
        className={[
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
          danger ? "bg-failed/10 text-failed" : "bg-primarySoft text-primary"
        ].join(" ")}
      >
        <Icon size={16} />
      </span>
      <div className="min-w-0">
        <p className={["text-[13px] font-medium", danger ? "text-failed" : "text-ink"].join(" ")}>
          {label}
        </p>
        <p className="text-[11px] text-inkMuted">{description}</p>
      </div>
    </button>
  );
}
