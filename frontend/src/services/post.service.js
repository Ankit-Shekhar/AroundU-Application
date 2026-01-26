<<<<<<< HEAD
import { api } from "../config/api";
import { API } from "../constants/apiEndpoints";

export const postService = {
  async getFeed(groupId) {
    const { data } = await api.get(API.POSTS.FEED(groupId));
    return data;
  },
  async createPost(groupId, payload) {
    const { data } = await api.post(API.POSTS.CREATE(groupId), payload);
    return data;
  },
  async likePost(postId) {
    const { data } = await api.post(API.POSTS.LIKE(postId));
    return data;
  },
  async comment(postId, payload) {
    const { data } = await api.post(API.POSTS.COMMENT(postId), payload);
    return data;
  },
};
=======
import { api } from "../config/api";
import { API } from "../constants/apiEndpoints";

export const postService = {
  async getFeed(groupId) {
    const { data } = await api.get(API.POSTS.FEED(groupId));
    return data;
  },
  async createPost(groupId, payload) {
    const { data } = await api.post(API.POSTS.CREATE(groupId), payload);
    return data;
  },
  async likePost(postId) {
    const { data } = await api.post(API.POSTS.LIKE(postId));
    return data;
  },
  async comment(postId, payload) {
    const { data } = await api.post(API.POSTS.COMMENT(postId), payload);
    return data;
  },
};
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
