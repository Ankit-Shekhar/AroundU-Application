/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { userService } from "../services/user.service";
import { useAuth } from "../hooks/useAuth";

export const ThemeContext = createContext(null);

const THEME_STORAGE_KEY = "aroundu.theme";

function applyThemeClass(theme) {
  const next = theme === "dark" ? "dark" : "light";
  document.documentElement.classList.toggle("dark", next === "dark");
  // Helps native controls follow theme
  document.documentElement.style.colorScheme = next;
}

function readStoredTheme() {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    if (v === "dark" || v === "light") return v;
  } catch {
    // ignore
  }
  return "light";
}

function storeTheme(theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore
  }
}

export default function ThemeProvider({ children }) {
  const { isAuthed, user, updateUser } = useAuth();

  const [theme, setThemeState] = useState(() => readStoredTheme());
  const [saving, setSaving] = useState(false);
  const hasHydratedFromUserRef = useRef(false);
  const lastUserIdRef = useRef(null);

  // When user loads/changes, trust backend preference.
  useEffect(() => {
    const userId = user?._id || null;
    if (lastUserIdRef.current !== userId) {
      lastUserIdRef.current = userId;
      hasHydratedFromUserRef.current = false;
    }

    if (hasHydratedFromUserRef.current) return;

    const preferred = user?.preferredTheme;
    if (preferred === "dark" || preferred === "light") {
      setThemeState(preferred);
      storeTheme(preferred);
      applyThemeClass(preferred);
    }

    hasHydratedFromUserRef.current = true;
  }, [user?._id, user?.preferredTheme]);

  useEffect(() => {
    applyThemeClass(theme);
    storeTheme(theme);
  }, [theme]);

  const setTheme = useCallback(async (nextTheme) => {
    const resolved = nextTheme === "dark" ? "dark" : "light";

    setThemeState(resolved);

    if (!isAuthed) {
      return;
    }

    setSaving(true);
    try {
      const updated = await userService.updateTheme(resolved);
      updateUser({ preferredTheme: updated?.preferredTheme || resolved });
    } finally {
      setSaving(false);
    }
  }, [isAuthed, updateUser]);

  const toggleTheme = useCallback(async () => {
    await setTheme(theme === "dark" ? "light" : "dark");
  }, [setTheme, theme]);

  const value = useMemo(
    () => ({
      theme,
      saving,
      setTheme,
      toggleTheme,
    }),
    [theme, saving, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
