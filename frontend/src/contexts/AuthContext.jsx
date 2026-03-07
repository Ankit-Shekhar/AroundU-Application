/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useEffect, useMemo, useState } from "react";
import { AUTH_STORAGE_KEYS, setAuthToken } from "../config/api";
import { authService } from "../services/auth.service";

export const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(AUTH_STORAGE_KEYS.accessToken);
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  async function bootstrap() {
    try {
      const storedToken = (() => {
        try {
          return localStorage.getItem(AUTH_STORAGE_KEYS.accessToken);
        } catch {
          return null;
        }
      })();

      if (!storedToken) {
        setUser(null);
        return;
      }

      setAuthToken(storedToken);
      const me = await authService.me();
      // Backend returns the user object as data.
      setUser(me);
    } catch {
      setUser(null);
      setToken(null);
      setAuthToken(null);
      try {
        localStorage.removeItem(AUTH_STORAGE_KEYS.accessToken);
        localStorage.removeItem(AUTH_STORAGE_KEYS.refreshToken);
      } catch {
        // ignore
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    bootstrap();
  }, []);

  const isAuthed = !!user;

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthed,
      loading,
      updateUser(patch) {
        setUser((prev) => {
          if (!prev) return prev;
          if (typeof patch === "function") return patch(prev);
          return { ...prev, ...(patch || {}) };
        });
      },
      async refreshMe() {
        const me = await authService.me();
        setUser(me);
        // Also sync token state from localStorage (useful after OAuth callback)
        const storedToken = (() => {
          try { return localStorage.getItem(AUTH_STORAGE_KEYS.accessToken); } catch { return null; }
        })();
        if (storedToken && storedToken !== token) {
          setToken(storedToken);
        }
        return me;
      },
      async login({ email, password }) {
        const res = await authService.login({ email, password });

        const accessToken = res?.accessToken || res?.token;
        const refreshToken = res?.refreshToken;

        if (accessToken) {
          setToken(accessToken);
          setAuthToken(accessToken);
          try {
            localStorage.setItem(AUTH_STORAGE_KEYS.accessToken, accessToken);
            if (refreshToken) {
              localStorage.setItem(AUTH_STORAGE_KEYS.refreshToken, refreshToken);
            }
          } catch {
            // ignore
          }
        }

        setUser(res?.user || null);
        return res;
      },
      async register(payload) {
        const res = await authService.register(payload);
        return res;
      },
      async logout() {
        try {
          await authService.logout();
        } finally {
          setUser(null);
          setToken(null);
          setAuthToken(null);
          try {
            localStorage.removeItem(AUTH_STORAGE_KEYS.accessToken);
            localStorage.removeItem(AUTH_STORAGE_KEYS.refreshToken);
          } catch {
            // ignore
          }
        }
      },
    }),
    [user, token, isAuthed, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}