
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

  async updateAccountDetails({ fullName, email }) {
    const { data } = await api.patch(API.USERS.UPDATE_ACCOUNT, {
      fullName,
      email,
    });
    return unwrapApiResponse(data);
  },

  async updatePassword({ oldPassword, newPassword }) {
    const { data } = await api.post(API.USERS.UPDATE_PASSWORD, {
      oldPassword,
      newPassword,
    });
    return unwrapApiResponse(data);
  },

  async updateAvatar(avatarFile) {
    const form = new FormData();
    form.append("avatar", avatarFile);
    const { data } = await api.patch(API.USERS.UPDATE_AVATAR, form);
    return unwrapApiResponse(data);
  },

  async updateTheme(theme) {
    const { data } = await api.patch(API.USERS.UPDATE_THEME, { theme });
    return unwrapApiResponse(data);
  },
};