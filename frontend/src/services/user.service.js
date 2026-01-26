
import { api } from "../config/api";
import { API } from "../constants/apiEndpoints";

function unwrapApiResponse(responseData) {
  if (responseData && typeof responseData === "object" && "data" in responseData) {
    return responseData.data;
  }
  return responseData;
}

export const userService = {
  async updateLocation({ latitude, longitude }) {
    const { data } = await api.patch(API.USERS.UPDATE_LOCATION, {
      latitude,
      longitude,
    });
    return unwrapApiResponse(data);
  },
};