<<<<<<< HEAD
export const groupService = {
  async getDefaultGroups() {
    await new Promise((r) => setTimeout(r, 300));
    return {
      groups: [
        { id: "g_sports", name: "Nearby Sports Players" },
        { id: "g_fitness", name: "Morning Fitness Squad" },
        { id: "g_causes", name: "Local Social Causes" },
      ],
    };
  },

  async getNearbyGroups() {
    await new Promise((r) => setTimeout(r, 300));
    return {
      groups: [
        { id: "g_park_run", name: "Central Park Runners" },
        { id: "g_yoga", name: "Community Yoga Circle" },
      ],
    };
  },

  async createGroup(payload) {
    await new Promise((r) => setTimeout(r, 300));
    return {
      group: {
        id: "g_new",
        ...payload,
      },
    };
  },

  async getGroupDetails(groupId) {
    await new Promise((r) => setTimeout(r, 300));
    return {
      group: {
        id: groupId,
        name: `Demo Group ${groupId}`,
        description: "Mock group description for development without backend.",
      },
    };
  },

  async joinGroup(groupId) {
    await new Promise((r) => setTimeout(r, 200));
    return { ok: true };
  },
};
=======
export const groupService = {
  async getDefaultGroups() {
    await new Promise((r) => setTimeout(r, 300));
    return {
      groups: [
        { id: "g_sports", name: "Nearby Sports Players" },
        { id: "g_fitness", name: "Morning Fitness Squad" },
        { id: "g_causes", name: "Local Social Causes" },
      ],
    };
  },

  async getNearbyGroups() {
    await new Promise((r) => setTimeout(r, 300));
    return {
      groups: [
        { id: "g_park_run", name: "Central Park Runners" },
        { id: "g_yoga", name: "Community Yoga Circle" },
      ],
    };
  },

  async createGroup(payload) {
    await new Promise((r) => setTimeout(r, 300));
    return {
      group: {
        id: "g_new",
        ...payload,
      },
    };
  },

  async getGroupDetails(groupId) {
    await new Promise((r) => setTimeout(r, 300));
    return {
      group: {
        id: groupId,
        name: `Demo Group ${groupId}`,
        description: "Mock group description for development without backend.",
      },
    };
  },

  async joinGroup(groupId) {
    await new Promise((r) => setTimeout(r, 200));
    return { ok: true };
  },
};
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
