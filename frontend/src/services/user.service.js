<<<<<<< HEAD
export const userService = {
  async updateLocation({ latitude, longitude }) {
    console.log("Mock send location:", latitude, longitude);
    await new Promise((r) => setTimeout(r, 300));
    return { ok: true };
  },
};
=======
export const userService = {
  async updateLocation({ latitude, longitude }) {
    console.log("Mock send location:", latitude, longitude);
    await new Promise((r) => setTimeout(r, 300));
    return { ok: true };
  },
};
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
