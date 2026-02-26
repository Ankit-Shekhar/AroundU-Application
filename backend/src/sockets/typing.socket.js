export function registerTypingHandlers(io, socket) {
	socket.on("typingStatus", (payload) => {
		if (!payload) return;
		const { roomType, roomId, isTyping } = payload;
		if (!roomType || !roomId) return;
		const normalizedType = String(roomType).toLowerCase();
		if (!["group", "community"].includes(normalizedType)) return;
		const normalizedId = String(roomId);
		if (!socket.rooms.has(normalizedId)) return;

		socket.to(normalizedId).emit("typingStatus", {
			roomType: normalizedType,
			roomId: normalizedId,
			userId: socket.user?._id ? String(socket.user._id) : "",
			userName: socket.user?.name ? String(socket.user.name) : "",
			isTyping: Boolean(isTyping),
		});
	});
}
