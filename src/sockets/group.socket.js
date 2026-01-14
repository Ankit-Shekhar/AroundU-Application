import Group from "../models/group.model.js";
import GroupMember from "../models/groupMember.model.js";
import Message from "../models/message.model.js";

export function registerGroupHandlers(io, socket) {
	// 1️⃣ joinGroup
	socket.on("joinGroup", async (payload, ack) => {
		try {
			const { groupId } = payload || {};
			if (!groupId) throw new Error("groupId required");

			// Validate group exists (no writes)
			const group = await Group.findById(groupId).select("_id");
			if (!group) throw new Error("Group not found");

			// Verify membership (no writes)
			const isMember = await GroupMember.exists({ userId: socket.user?._id, groupId });
			if (!isMember) throw new Error("Not a member of this group");

			// Join room using plain groupId
			socket.join(groupId);
			io.to(groupId).emit("userJoined", { userId: socket.user?._id, groupId });
			ack?.({ ok: true });
		} catch (err) {
			ack?.({ ok: false, error: err?.message || "join failed" });
		}
	});

	// 2️⃣ leaveGroup
	socket.on("leaveGroup", (payload, ack) => {
		try {
			const { groupId } = payload || {};
			if (!groupId) throw new Error("groupId required");

			socket.leave(groupId);
			io.to(groupId).emit("userLeft", { userId: socket.user?._id, groupId });
			ack?.({ ok: true });
		} catch (err) {
			ack?.({ ok: false, error: err?.message || "leave failed" });
		}
	});

	// 3️⃣ sendMessage
	socket.on("sendMessage", async (payload, ack) => {
		try {
			const { groupId, text, mediaUrl, mediaType } = payload || {};
			if (!groupId) throw new Error("groupId required");

			// Minimal validation
			if (!text && !mediaUrl) throw new Error("text or media required");
			if (mediaUrl && mediaType && !["image", "video"].includes(mediaType)) {
				throw new Error("invalid mediaType");
			}

			// Verify membership before persisting
			const isMember = await GroupMember.exists({ userId: socket.user?._id, groupId });
			if (!isMember) throw new Error("Not a member of this group");

			// Persist message (reuse model; no extra business logic here)
			const message = await Message.create({
				groupId,
				senderId: socket.user?._id,
				text,
				mediaUrl,
				mediaType,
			});

			// Emit without mutating message
			io.to(groupId).emit("newMessage", {
				_id: message._id,
				groupId: message.groupId,
				senderId: message.senderId,
				text: message.text,
				mediaUrl: message.mediaUrl,
				mediaType: message.mediaType,
				createdAt: message.createdAt,
			});

			ack?.({ ok: true, messageId: message._id });
		} catch (err) {
			ack?.({ ok: false, error: err?.message || "send failed" });
		}
	});
}

