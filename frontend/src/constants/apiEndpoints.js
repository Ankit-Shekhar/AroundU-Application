<<<<<<< HEAD
export const API = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    ME: "/auth/me",
    LOGOUT: "/auth/logout",
  },
  USER: {
    UPDATE_LOCATION: "/user/location",
  },
  GROUPS: {
    DEFAULTS: "/groups/defaults",
    NEARBY: "/groups/nearby",
    CREATE: "/groups",
    DETAILS: (groupId) => `/groups/${groupId}`,
    JOIN: (groupId) => `/groups/${groupId}/join`,
  },
  POSTS: {
    FEED: (groupId) => `/groups/${groupId}/posts`,
    CREATE: (groupId) => `/groups/${groupId}/posts`,
    LIKE: (postId) => `/posts/${postId}/like`,
    COMMENT: (postId) => `/posts/${postId}/comment`,
  },
  MEETINGS: {
    LIST: (groupId) => `/groups/${groupId}/meetings`,
    RECOMMENDED: (groupId) => `/groups/${groupId}/meetings/recommended`,
  },
  MESSAGES: {
    HISTORY: (groupId) => `/groups/${groupId}/messages`,
  },
};
=======
export const API = {
  AUTH: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    ME: "/auth/me",
    LOGOUT: "/auth/logout",
  },
  USER: {
    UPDATE_LOCATION: "/user/location",
  },
  GROUPS: {
    DEFAULTS: "/groups/defaults",
    NEARBY: "/groups/nearby",
    CREATE: "/groups",
    DETAILS: (groupId) => `/groups/${groupId}`,
    JOIN: (groupId) => `/groups/${groupId}/join`,
  },
  POSTS: {
    FEED: (groupId) => `/groups/${groupId}/posts`,
    CREATE: (groupId) => `/groups/${groupId}/posts`,
    LIKE: (postId) => `/posts/${postId}/like`,
    COMMENT: (postId) => `/posts/${postId}/comment`,
  },
  MEETINGS: {
    LIST: (groupId) => `/groups/${groupId}/meetings`,
    RECOMMENDED: (groupId) => `/groups/${groupId}/meetings/recommended`,
  },
  MESSAGES: {
    HISTORY: (groupId) => `/groups/${groupId}/messages`,
  },
};
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
