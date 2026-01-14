export function registerPostHandlers(io, socket) {
  // 1️⃣ newPost — broadcast only, no validation/DB
  socket.on("newPost", (payload, ack) => {
	const { groupId, post } = payload || {};
	io.to(groupId).emit("newPost", post);
	ack?.({ ok: true });
  });

  // 2️⃣ postLiked — broadcast updated count, no DB interaction
  socket.on("postLiked", (payload, ack) => {
	const { groupId, postId, likeCount } = payload || {};
	io.to(groupId).emit("postLiked", { postId, likeCount });
	ack?.({ ok: true });
  });
}

