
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

  async createGroup({ name, category, subCategory, description, latitude, longitude, radiusKm }) {
    const { data } = await api.post(API.GROUP.CREATE, {
      name,
      category,
      subCategory,
      description,
      latitude,
      longitude,
      radiusKm,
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
    if (fromMine) return { group: { ...fromMine, isJoined: true } };

    const nearby = await safe(() => this.getNearbyGroups());
    const fromNearby = nearby?.groups?.find((g) => String(g.id) === idStr);
    if (fromNearby) return { group: { ...fromNearby, isJoined: false } };

    throw new Error("Group not found");
  },

  async joinGroup(groupId) {
    const { data } = await api.post(API.GROUP_MEMBER.JOIN, { groupId });
    return unwrapApiResponse(data);
  },

  async getMeetingPoints(groupId) {
    const { data } = await api.get(API.GROUP.MEETING_POINTS(groupId));
    const payload = unwrapApiResponse(data);
    return {
      meetingPoints: Array.isArray(payload?.meetingPoints) ? payload.meetingPoints : [],
      lastFetchedAt: payload?.lastFetchedAt || null,
      lastError: payload?.lastError || null,
      lastResultCount: payload?.lastResultCount ?? null,
    };
  },

  async leaveGroup(groupId) {
    const { data } = await api.delete(API.GROUP_MEMBER.LEAVE(groupId));
    return unwrapApiResponse(data);
  },

  async updateLocation(groupId, { latitude, longitude }) {
    const { data } = await api.patch(API.GROUP.UPDATE_LOCATION(groupId), {
      latitude,
      longitude,
    });
    const group = unwrapApiResponse(data);
    return { group: normalizeGroup(group) };
  },
};
