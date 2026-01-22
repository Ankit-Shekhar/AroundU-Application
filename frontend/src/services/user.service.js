export const userService = {
  async updateLocation({ latitude, longitude }) {
    console.log("Mock send location:", latitude, longitude);
    await new Promise((r) => setTimeout(r, 300));
    return { ok: true };
  },
};
