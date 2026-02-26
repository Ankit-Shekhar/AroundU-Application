import Community from "../models/community.model.js";
import CommunityMember from "../models/communityMember.model.js";
import Message from "../models/message.model.js";
import { User } from "../models/user.model.js";
import { emitToCommunityMembers } from "../utils/socketRooms.js";

export function registerCommunityHandlers(io, socket) {
	// 1️⃣ joinCommunity
	socket.on("joinCommunity", async (payload, ack) => {
		try {
			const { communityId } = payload || {};
			if (!communityId) throw new Error("communityId required");

			const community = await Community.findById(communityId).select("_id");
			if (!community) throw new Error("Community not found");

			// superAdmin can join any room
			const isSuperAdmin = socket.user?.role === "superAdmin";
			if (!isSuperAdmin) {
				const isMember = await CommunityMember.exists({ userId: socket.user?._id, communityId });
				if (!isMember) throw new Error("Not a member of this community");
			}

			const roomId = String(communityId);
			socket.join(roomId);
			io.to(roomId).emit("userJoined", { userId: socket.user?._id, communityId: roomId });
			ack?.({ ok: true });
		} catch (err) {
			ack?.({ ok: false, error: err?.message || "join failed" });
		}
	});

	// 2️⃣ leaveCommunity
	socket.on("leaveCommunity", (payload, ack) => {
		try {
			const { communityId } = payload || {};
			if (!communityId) throw new Error("communityId required");

			const roomId = String(communityId);
			socket.leave(roomId);
			io.to(roomId).emit("userLeft", { userId: socket.user?._id, communityId: roomId });
			ack?.({ ok: true });
		} catch (err) {
			ack?.({ ok: false, error: err?.message || "leave failed" });
		}
	});

	// 3️⃣ sendCommunityMessage
	socket.on("sendCommunityMessage", async (payload, ack) => {
		try {
			const { communityId, text, mediaUrl, mediaType } = payload || {};
			if (!communityId) throw new Error("communityId required");

			if (!text && !mediaUrl) throw new Error("text or media required");
			if (mediaUrl && mediaType && !["image", "video"].includes(mediaType)) {
				throw new Error("invalid mediaType");
			}

			const isSuperAdmin = socket.user?.role === "superAdmin";
			if (!isSuperAdmin) {
				const isMember = await CommunityMember.exists({ userId: socket.user?._id, communityId });
				if (!isMember) throw new Error("Not a member of this community");
			}

			const message = await Message.create({
				communityId,
				senderId: socket.user?._id,
				text,
				mediaUrl,
				mediaType,
			});

			const sender = await User.findById(socket.user?._id).select("name avatar");

			const roomId = String(communityId);
			const payloadOut = {
				_id: message._id,
				communityId: roomId,
				senderId: message.senderId,
				senderName: sender?.name,
				senderAvatar: sender?.avatar,
				text: message.text,
				mediaUrl: message.mediaUrl,
				mediaType: message.mediaType,
				createdAt: message.createdAt,
			};

			io.to(roomId).emit("newMessage", payloadOut);
			await emitToCommunityMembers(io, communityId, "newMessage", payloadOut);

			ack?.({ ok: true, messageId: message._id });
		} catch (err) {
			ack?.({ ok: false, error: err?.message || "send failed" });
		}
	});
}
