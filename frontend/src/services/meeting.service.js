<<<<<<< HEAD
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
=======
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
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
