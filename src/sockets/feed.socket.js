export function registerPostHandlers(io, socket) {
  // 1️⃣ newPost — broadcast only, no validation/DB
  socket.on("newPost", (payload, ack) => {
	const { groupId, post } = payload || {};
	if (!groupId) return ack?.({ ok: false, error: "groupId required" });
	const roomId = String(groupId);
	io.to(roomId).emit("newPost", post);
	ack?.({ ok: true });
  });

  // 2️⃣ postLiked — broadcast updated count, no DB interaction
  socket.on("postLiked", (payload, ack) => {
	const { groupId, postId, likeCount } = payload || {};
	if (!groupId) return ack?.({ ok: false, error: "groupId required" });
	const roomId = String(groupId);
	io.to(roomId).emit("postLiked", { postId, likeCount });
	ack?.({ ok: true });
  });
}

