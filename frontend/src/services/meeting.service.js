
import { api } from "../config/api";
import { API } from "../constants/apiEndpoints";

function unwrapApiResponse(responseData) {
  if (responseData && typeof responseData === "object" && "data" in responseData) {
    return responseData.data;
  }
  return responseData;
}

export const meetingService = {
  async list(groupId) {
    const { data } = await api.get(API.MEETINGS.LIST(groupId));
    return unwrapApiResponse(data);
  },
  async create(payload) {
    const { data } = await api.post(API.MEETINGS.CREATE, payload);
    return unwrapApiResponse(data);
  },
};