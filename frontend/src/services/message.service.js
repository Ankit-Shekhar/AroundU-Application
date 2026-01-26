<<<<<<< HEAD
export const messageService = {
  async history(groupId) {
    await new Promise((r) => setTimeout(r, 200));
    return {
      messages: [
        { id: "m1", groupId, senderName: "Alex", text: "Welcome to this demo chat!" },
        { id: "m2", groupId, senderName: "Jamie", text: "Backend is not ready yet 🙂" },
      ],
    };
  },
};
=======
export const messageService = {
  async history(groupId) {
    await new Promise((r) => setTimeout(r, 200));
    return {
      messages: [
        { id: "m1", groupId, senderName: "Alex", text: "Welcome to this demo chat!" },
        { id: "m2", groupId, senderName: "Jamie", text: "Backend is not ready yet 🙂" },
      ],
    };
  },
};
>>>>>>> b11512c0b7813643a6b27f51ce344a50cf34d5b6
