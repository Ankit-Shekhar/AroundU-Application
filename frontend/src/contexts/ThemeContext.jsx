/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useCallback, useEffect, useMemo } from "react";

export const ThemeContext = createContext(null);

function applyThemeClass(theme) {
  const next = theme === "dark" ? "dark" : "light";
  document.documentElement.classList.toggle("dark", next === "dark");
  // Helps native controls follow theme
  document.documentElement.style.colorScheme = next;
}

export default function ThemeProvider({ children }) {
  // Dark-mode only: always apply dark theme at the document level.
  useEffect(() => {
    applyThemeClass("dark");
  }, []);

  const theme = "dark";
  const saving = false;

  const setTheme = useCallback(async () => {
    // no-op (dark mode only)
  }, []);

  const toggleTheme = useCallback(async () => {
    // no-op (dark mode only)
  }, []);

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
