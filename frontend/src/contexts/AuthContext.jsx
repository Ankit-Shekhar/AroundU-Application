<<<<<<< HEAD
import React, { createContext, useEffect, useMemo, useState } from "react";
import { setAuthToken } from "../config/api";
import { authService } from "../services/auth.service";

export const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null); // only if backend returns JWT to JS
  const [loading, setLoading] = useState(true);

  async function bootstrap() {
    try {
      // If backend uses HttpOnly cookies, this still works by calling /me with credentials.
      const me = await authService.me();
      setUser(me.user);
    } catch (e) {
      setUser(null);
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
      async login({ email, password }) {
        const res = await authService.login({ email, password });

        // Option A (recommended): backend sets HttpOnly cookie; no token in JS.
        // Option B: backend returns JWT; store in memory only (NOT localStorage).
        if (res.token) {
          setToken(res.token);
          setAuthToken(res.token);
        }

        setUser(res.user);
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
        }
      },
    }),
    [user, token, isAuthed, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
=======
import React, { createContext, useEffect, useMemo, useState } from "react";
import { setAuthToken } from "../config/api";
import { authService } from "../services/auth.service";

export const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null); // only if backend returns JWT to JS
  const [loading, setLoading] = useState(true);

  async function bootstrap() {
    try {
      // If backend uses HttpOnly cookies, this still works by calling /me with credentials.
      const me = await authService.me();
      setUser(me.user);
    } catch (e) {
      setUser(null);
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
      async login({ email, password }) {
        const res = await authService.login({ email, password });

        // Option A (recommended): backend sets HttpOnly cookie; no token in JS.
        // Option B: backend returns JWT; store in memory only (NOT localStorage).
        if (res.token) {
          setToken(res.token);
          setAuthToken(res.token);
        }

        setUser(res.user);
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
        }
      },
    }),
    [user, token, isAuthed, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
