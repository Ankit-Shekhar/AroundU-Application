
import { api } from "../config/api";
import { API } from "../constants/apiEndpoints";

function unwrapApiResponse(responseData) {
  if (responseData && typeof responseData === "object" && "data" in responseData) {
    return responseData.data;
  }
  return responseData;
}

function normalizeGroup(group) {
  if (!group || typeof group !== "object") return group;
  return {
    ...group,
    id: group.id || group._id,
  };
}

function normalizeGroups(groups) {
  if (!Array.isArray(groups)) return [];
  return groups.map(normalizeGroup);
}

export const groupService = {
  async getDefaultGroups() {
    const { data } = await api.get(API.GROUP.DEFAULTS);
    const groups = unwrapApiResponse(data);
    return { groups: normalizeGroups(groups) };
  },

  async getNearbyGroups({ radiusKm = 10 } = {}) {
    const { data } = await api.get(API.GROUP.NEARBY, {
      params: { radius: radiusKm },
    });
    const groups = unwrapApiResponse(data);
    return { groups: normalizeGroups(groups) };
  },

  async getMyGroups() {
    const { data } = await api.get(API.GROUP_MEMBER.MINE);
    const groups = unwrapApiResponse(data);
    return { groups: normalizeGroups(groups) };
  },

  async createGroup({ name, category, description, latitude, longitude, radius }) {
    const { data } = await api.post(API.GROUP.CREATE, {
      name,
      category,
      description,
      latitude,
      longitude,
      radius,
    });
    const group = unwrapApiResponse(data);
    return { group: normalizeGroup(group) };
  },

  // Note: backend does not currently expose a direct GET /group/:id route.
  // This is a best-effort lookup across lists the frontend already uses.
  async getGroupDetails(groupId) {
    const idStr = String(groupId);

    const safe = async (fn) => {
      try {
        return await fn();
      } catch {
        return null;
      }
    };

    const mine = await safe(() => this.getMyGroups());
    const fromMine = mine?.groups?.find((g) => String(g.id) === idStr);
    if (fromMine) return { group: fromMine };

    const defaults = await safe(() => this.getDefaultGroups());
    const fromDefaults = defaults?.groups?.find((g) => String(g.id) === idStr);
    if (fromDefaults) return { group: fromDefaults };

    const nearby = await safe(() => this.getNearbyGroups());
    const fromNearby = nearby?.groups?.find((g) => String(g.id) === idStr);
    if (fromNearby) return { group: fromNearby };

    throw new Error("Group not found");
  },

  async joinGroup(groupId) {
    const { data } = await api.post(API.GROUP_MEMBER.JOIN, { groupId });
    return unwrapApiResponse(data);
  },

  async leaveGroup(groupId) {
    const { data } = await api.delete(API.GROUP_MEMBER.LEAVE(groupId));
    return unwrapApiResponse(data);
  },
};
