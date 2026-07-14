import React, { createContext, useContext, useEffect, useState } from "react";
import { getSettings, saveSettings } from "../services/storage.js";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(false);
  const [ready, setReady] = useState(false);

  // Load persisted preference on mount
  useEffect(() => {
    let mounted = true;
    getSettings().then((settings) => {
      if (!mounted) return;
      setDarkMode(settings.darkMode);
      setReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Reflect darkMode onto <html> so Tailwind's `dark:` variant works,
  // and persist it so it survives popup close/reopen.
  useEffect(() => {
    if (!ready) return;
    document.documentElement.classList.toggle("dark", darkMode);
    saveSettings({ darkMode });
  }, [darkMode, ready]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  return (
    <ThemeContext.Provider value={{ darkMode, toggleDarkMode, ready }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider");
  return ctx;
}
