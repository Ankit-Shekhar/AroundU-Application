import { api } from "../config/api";
import { API } from "../constants/apiEndpoints";

function unwrapApiResponse(responseData) {
  if (responseData && typeof responseData === "object" && "data" in responseData) {
    return responseData.data;
  }
  return responseData;
}

function normalizeCommunity(community) {
  if (!community || typeof community !== "object") return community;
  return {
    ...community,
    id: community.id || community._id,
  };
}

export const communityService = {
  async getByCategory(category) {
    const key = String(category || "").toLowerCase();

    if (key === "sports") {
      const { data } = await api.get(API.COMMUNITIES.SPORTS);
      return normalizeCommunity(unwrapApiResponse(data));
    }
    if (key === "fitness") {
      const { data } = await api.get(API.COMMUNITIES.FITNESS);
      return normalizeCommunity(unwrapApiResponse(data));
    }
    if (key === "social") {
      const { data } = await api.get(API.COMMUNITIES.SOCIAL);
      return normalizeCommunity(unwrapApiResponse(data));
    }

    throw new Error("Invalid community category");
  },

  async getMyCommunities() {
    const { data } = await api.get(API.COMMUNITIES.MY);
    const list = unwrapApiResponse(data);
    return Array.isArray(list) ? list.map(normalizeCommunity) : [];
  },

  async join(category) {
    const { data } = await api.post(API.COMMUNITIES.JOIN(category));
    return normalizeCommunity(unwrapApiResponse(data));
  },

  async leave(category) {
    const { data } = await api.delete(API.COMMUNITIES.LEAVE(category));
    return unwrapApiResponse(data);
  },
};
