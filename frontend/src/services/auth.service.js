
import { api } from "../config/api";
import { API } from "../constants/apiEndpoints";

function unwrapApiResponse(responseData) {
  // Backend format: { statusCode, message, data, success }
  if (responseData && typeof responseData === "object" && "data" in responseData) {
    return responseData.data;
  }
  return responseData;
}

export const authService = {
  async login({ email, password }) {
    const { data } = await api.post(API.USERS.LOGIN, { email, password });
    return unwrapApiResponse(data);
  },

  async register({ name, email, password, avatarFile, latitude, longitude, interests }) {
    const form = new FormData();
    form.append("name", name);
    form.append("email", email);
    form.append("password", password);

    if (Array.isArray(interests)) {
      form.append("interests", JSON.stringify(interests));
    } else if (typeof interests === "string" && interests.trim()) {
      form.append("interests", interests);
    }

    // Backend requires either GeoJSON location or lat/lon.
    if (latitude !== undefined) form.append("latitude", String(latitude));
    if (longitude !== undefined) form.append("longitude", String(longitude));

    // Backend requires avatar (multipart field name: "avatar").
    if (avatarFile) form.append("avatar", avatarFile);

    const { data } = await api.post(API.USERS.REGISTER, form);
    return unwrapApiResponse(data);
  },

  async me() {
    const { data } = await api.get(API.USERS.ME);
    return unwrapApiResponse(data);
  },

  async logout() {
    const { data } = await api.post(API.USERS.LOGOUT);
    return unwrapApiResponse(data);
  },

  async forgotPassword({ email, newPassword }) {
    const { data } = await api.post(API.USERS.FORGOT_PASSWORD, {
      email,
      newPassword,
    });
    return unwrapApiResponse(data);
  },

  async refreshToken(refreshToken) {
    const { data } = await api.post(API.USERS.REFRESH, { refreshToken });
    return unwrapApiResponse(data);
  },
};
