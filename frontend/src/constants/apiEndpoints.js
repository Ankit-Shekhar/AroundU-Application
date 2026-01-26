
export const API = {
  // Backend is mounted at /api/v1 (see backend/src/app.js)
  // Do not rename backend routes; frontend should adapt to these.
  USERS: {
    REGISTER: "/users/register",
    LOGIN: "/users/login",
    LOGOUT: "/users/logout",
    REFRESH: "/users/refresh-token",
    ME: "/users/fetch-current-user-details",
    UPDATE_LOCATION: "/users/update-location",
  },

  GROUP: {
    CREATE: "/group/create-new-group",
    DEFAULTS: "/group/get-all-defaults-groups",
    NEARBY: "/group/get-nearby-groups",
  },

  GROUP_MEMBER: {
    JOIN: "/groupMember/join-group",
    LEAVE: (groupId) => `/groupMember/${groupId}/leave-group`,
    MINE: "/groupMember/get-all-my-groups",
  },

  POSTS: {
    CREATE: "/post/create-post",
    FEED: (groupId) => `/post/${groupId}/get-group-posts`,
  },

  LIKE: {
    TOGGLE: "/like/toggle-like",
    COUNT: (postId) => `/like/${postId}/like-count`,
  },

  COMMENT: {
    ADD: "/comment/add-comment",
    LIST: (postId) => `/comment/${postId}/get-post-comments`,
  },

  MEETINGS: {
    CREATE: "/meetings/create-meeting",
    LIST: (groupId) => `/meetings/${groupId}/get-group-meetings`,
  },

  MESSAGES: {
    HISTORY: (groupId) => `/message/${groupId}/get-group-messages`,
    CREATE: (groupId) => `/message/${groupId}/create-group-message`,
  },
};
