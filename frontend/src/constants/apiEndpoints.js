
export const API = {
  // Backend is mounted at /api/v1 (see backend/src/app.js)
  // Do not rename backend routes; frontend should adapt to these.
  USERS: {
    REGISTER: "/users/register",
    LOGIN: "/users/login",
    LOGOUT: "/users/logout",
    REFRESH: "/users/refresh-token",
    FORGOT_PASSWORD: "/users/forgot-password",
    UPDATE_PASSWORD: "/users/update-user-password",
    ME: "/users/fetch-current-user-details",
    UPDATE_LOCATION: "/users/update-location",
    UPDATE_ACCOUNT: "/users/update-account-details",
    UPDATE_AVATAR: "/users/update-avatar",
    UPDATE_THEME: "/users/update-theme",
    AUTH_GOOGLE: "/users/auth/google",
    AUTH_GITHUB: "/users/auth/github",
  },

  GROUP: {
    CREATE: "/group/create-new-group",
    NEARBY: "/group/get-nearby-groups",
    UPDATE_LOCATION: (groupId) => `/group/${groupId}/update-location`,
    DELETE: (groupId) => `/group/${groupId}/delete-group`,
    MATCH: {
      START: "/group/match",
      STATUS: (sessionId) => `/group/match/${sessionId}`,
    },
  },

  COMMUNITIES: {
    SPORTS: "/communities/sports",
    FITNESS: "/communities/fitness",
    SOCIAL: "/communities/social",
    MY: "/communities/my-communities",
    JOIN: (category) => `/communities/${category}/join`,
    LEAVE: (category) => `/communities/${category}/leave`,
  },

  GROUP_MEMBER: {
    JOIN: "/groupMember/join-group",
    LEAVE: (groupId) => `/groupMember/${groupId}/leave-group`,
    MINE: "/groupMember/get-all-my-groups",
  },

  POSTS: {
    CREATE: "/post/create-post",
    CREATE_COMMUNITY: "/post/create-community-post",
    FEED: (groupId) => `/post/${groupId}/get-group-posts`,
    COMMUNITY_FEED: (communityId) => `/post/${communityId}/get-community-posts`,
    DELETE_FOR_ME: (postId) => `/post/${postId}/delete-for-me`,
    DELETE_FOR_EVERYONE: (postId) => `/post/${postId}/delete-for-everyone`,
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

    COMMUNITY_HISTORY: (communityId) => `/message/${communityId}/get-community-messages`,
    COMMUNITY_CREATE: (communityId) => `/message/${communityId}/create-community-message`,

    DELETE_FOR_ME: (messageId) => `/message/${messageId}/delete-for-me`,
    DELETE_FOR_EVERYONE: (messageId) => `/message/${messageId}/delete-for-everyone`,
  },
};
