<<<<<<< HEAD
// src/services/auth.service.js
export const authService = {
  async login({ email, password }) {
    await new Promise((r) => setTimeout(r, 500));

    return {
      user: {
        id: "u_1",
        name: "Demo User",
        email,
      },
      token: "fake-jwt-token",
    };
  },

  async register(payload) {
    await new Promise((r) => setTimeout(r, 500));
    return { ok: true };
  },

  async me() {
    return { user: null };
  },

  async logout() {
    await new Promise((r) => setTimeout(r, 200));
    return { ok: true };
  },
};
=======
// src/services/auth.service.js
export const authService = {
  async login({ email, password }) {
    await new Promise((r) => setTimeout(r, 500));

    return {
      user: {
        id: "u_1",
        name: "Demo User",
        email,
      },
      token: "fake-jwt-token",
    };
  },

  async register(payload) {
    await new Promise((r) => setTimeout(r, 500));
    return { ok: true };
  },

  async me() {
    return { user: null };
  },

  async logout() {
    await new Promise((r) => setTimeout(r, 200));
    return { ok: true };
  },
};
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
