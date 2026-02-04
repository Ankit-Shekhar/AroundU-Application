
import { api } from "../config/api";
import { API } from "../constants/apiEndpoints";

function unwrapApiResponse(responseData) {
  if (responseData && typeof responseData === "object" && "data" in responseData) {
    return responseData.data;
  }
  return responseData;
}

export const postService = {
  async getFeed(groupId) {
    const { data } = await api.get(API.POSTS.FEED(groupId));
    return unwrapApiResponse(data);
  },

  async getCommunityFeed(communityId) {
    const { data } = await api.get(API.POSTS.COMMUNITY_FEED(communityId));
    return unwrapApiResponse(data);
  },
  // payload should be FormData with fields: groupId, caption, media
  async createPost(payload) {
    const { data } = await api.post(API.POSTS.CREATE, payload);
    return unwrapApiResponse(data);
  },

  // payload should be FormData with fields: communityId, caption, media
  async createCommunityPost(payload) {
    const { data } = await api.post(API.POSTS.CREATE_COMMUNITY, payload);
    return unwrapApiResponse(data);
  },
  async likePost(postId) {
    const { data } = await api.post(API.LIKE.TOGGLE, { postId });
    return unwrapApiResponse(data);
  },

  async getLikeCount(postId) {
    const { data } = await api.get(API.LIKE.COUNT(postId));
    return unwrapApiResponse(data);
  },
  async comment(postId, { text }) {
    const { data } = await api.post(API.COMMENT.ADD, { postId, text });
    return unwrapApiResponse(data);
  },

  async listComments(postId) {
    const { data } = await api.get(API.COMMENT.LIST(postId));
    return unwrapApiResponse(data);
  },

  async deleteForMe(postId) {
    const { data } = await api.delete(API.POSTS.DELETE_FOR_ME(postId));
    return unwrapApiResponse(data);
  },

  async deleteForEveryone(postId) {
    const { data } = await api.delete(API.POSTS.DELETE_FOR_EVERYONE(postId));
    return unwrapApiResponse(data);
  },
};