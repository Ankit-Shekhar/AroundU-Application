import Group from "../models/group.model.js";
import GroupMember from "../models/groupMember.model.js";
import Message from "../models/message.model.js";
import { User } from "../models/user.model.js";
import { emitToGroupMembers } from "../utils/socketRooms.js";

export function registerGroupHandlers(io, socket) {
	// 1️⃣ joinGroup
	socket.on("joinGroup", async (payload, ack) => {
		try {
			const { groupId } = payload || {};
			if (!groupId) throw new Error("groupId required");

			// Validate group exists (no writes)
			const group = await Group.findById(groupId).select("_id");
			if (!group) throw new Error("Group not found");

			// Verify membership (no writes) — superAdmin can join any room
			const isSuperAdmin = socket.user?.role === "superAdmin";
			if (!isSuperAdmin) {
				const isMember = await GroupMember.exists({ userId: socket.user?._id, groupId });
				if (!isMember) throw new Error("Not a member of this group");
			}

			const roomId = String(groupId);
			socket.join(roomId);
			io.to(roomId).emit("userJoined", { userId: socket.user?._id, groupId: roomId });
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

			const roomId = String(groupId);
			socket.leave(roomId);
			io.to(roomId).emit("userLeft", { userId: socket.user?._id, groupId: roomId });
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

			// Verify membership before persisting — superAdmin can send too
			const isSuperAdmin = socket.user?.role === "superAdmin";
			if (!isSuperAdmin) {
				const isMember = await GroupMember.exists({ userId: socket.user?._id, groupId });
				if (!isMember) throw new Error("Not a member of this group");
			}

			// Persist message (reuse model; no extra business logic here)
			const message = await Message.create({
				groupId,
				senderId: socket.user?._id,
				text,
				mediaUrl,
				mediaType,
			});

			const sender = await User.findById(socket.user?._id).select("name avatar");

			// Emit without mutating message
			const roomId = String(groupId);
			const payloadOut = {
				_id: message._id,
				groupId: roomId,
				senderId: message.senderId,
				senderName: sender?.name,
				senderAvatar: sender?.avatar,
				text: message.text,
				mediaUrl: message.mediaUrl,
				mediaType: message.mediaType,
				createdAt: message.createdAt,
			};

			io.to(roomId).emit("newMessage", payloadOut);
			// Also emit to each member's user room for unread badges / dashboard beeps.
			await emitToGroupMembers(io, groupId, "newMessage", payloadOut);

			ack?.({ ok: true, messageId: message._id });
		} catch (err) {
			ack?.({ ok: false, error: err?.message || "send failed" });
		}
	});
}

