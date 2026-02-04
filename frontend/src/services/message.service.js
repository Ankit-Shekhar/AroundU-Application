
import { api } from "../config/api";
import { API } from "../constants/apiEndpoints";

function unwrapApiResponse(responseData) {
  if (responseData && typeof responseData === "object" && "data" in responseData) {
    return responseData.data;
  }
  return responseData;
}

function normalizeMessage(m) {
  if (!m || typeof m !== "object") return m;
  return {
    ...m,
    id: m.id || m._id,
  };
}

export const messageService = {
  async history(groupId) {
    const { data } = await api.get(API.MESSAGES.HISTORY(groupId));
    const messages = unwrapApiResponse(data);
    return { messages: Array.isArray(messages) ? messages.map(normalizeMessage) : [] };
  },

  async communityHistory(communityId) {
    const { data } = await api.get(API.MESSAGES.COMMUNITY_HISTORY(communityId));
    const messages = unwrapApiResponse(data);
    return { messages: Array.isArray(messages) ? messages.map(normalizeMessage) : [] };
  },

  async send(groupId, { text, mediaFile } = {}) {
    const hasMedia = !!mediaFile;
    const hasText = typeof text === "string" && text.trim().length > 0;

    const payload = hasMedia ? (() => {
      const form = new FormData();
      if (hasText) form.append("text", text.trim());
      form.append("media", mediaFile);
      return form;
    })() : { ...(hasText ? { text: text.trim() } : {}) };

    const { data } = await api.post(API.MESSAGES.CREATE(groupId), payload);
    const message = unwrapApiResponse(data);
    return normalizeMessage(message);
  },

  async sendCommunity(communityId, { text, mediaFile } = {}) {
    const hasMedia = !!mediaFile;
    const hasText = typeof text === "string" && text.trim().length > 0;

    const payload = hasMedia ? (() => {
      const form = new FormData();
      if (hasText) form.append("text", text.trim());
      form.append("media", mediaFile);
      return form;
    })() : { ...(hasText ? { text: text.trim() } : {}) };

    const { data } = await api.post(API.MESSAGES.COMMUNITY_CREATE(communityId), payload);
    const message = unwrapApiResponse(data);
    return normalizeMessage(message);
  },

  async deleteForMe(messageId) {
    const { data } = await api.delete(API.MESSAGES.DELETE_FOR_ME(messageId));
    const message = unwrapApiResponse(data);
    return normalizeMessage(message);
  },

  async deleteForEveryone(messageId) {
    const { data } = await api.delete(API.MESSAGES.DELETE_FOR_EVERYONE(messageId));
    const message = unwrapApiResponse(data);
    return normalizeMessage(message);
  },
};
