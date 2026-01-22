import { api } from "../config/api";
import { API } from "../constants/apiEndpoints";

export const meetingService = {
  async list(groupId) {
    const { data } = await api.get(API.MEETINGS.LIST(groupId));
    return data;
  },
  async recommended(groupId) {
    const { data } = await api.get(API.MEETINGS.RECOMMENDED(groupId));
    return data;
  },
};
