import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import Message from "../models/message.model.js";
import GroupMember from "../models/groupMember.model.js";
import CommunityMember from "../models/communityMember.model.js";
import { getIO } from "../sockets/index.js";
import { uploadOnCloudinary, deleteFromCloudinaryByPublicId, deleteFromCloudinaryByUrl } from "../utils/cloudinary.js";
import { emitToGroupMembers, emitToCommunityMembers } from "../utils/socketRooms.js";

const DELETE_FOR_EVERYONE_WINDOW_MS = 24 * 60 * 60 * 1000;

function isSuperAdminRequest(req) {
	return req.user?.role === "superAdmin";
}

// 1️⃣ getGroupMessages
const getGroupMessages = asyncHandler(async (req, res) => {
	const { groupId } = req.params || {};

	const userId = await req.user?._id;
	if (!userId) {
		throw new ApiError(401, "Unauthorized");
	}

	if (!groupId) {
		throw new ApiError(400, "groupId is required");
	}

	// Verify membership
	if (!isSuperAdminRequest(req)) {
		const membership = await GroupMember.findOne({ userId, groupId });
		if (!membership) {
			throw new ApiError(403, "You are not a member of this group");
		}
	}

	// Fetch messages sorted ascending by time
	const messages = await Message.find({ groupId, deletedFor: { $ne: userId } })
		.populate({ path: "senderId", select: "name avatar" })
		.sort({ createdAt: 1 });

	return res
		.status(200)
		.json(new ApiResponse(200, "Messages fetched successfully", messages));
});


// 1️⃣b getCommunityMessages
const getCommunityMessages = asyncHandler(async (req, res) => {
	const { communityId } = req.params || {};

	const userId = await req.user?._id;
	if (!userId) {
		throw new ApiError(401, "Unauthorized");
	}

	if (!communityId) {
		throw new ApiError(400, "communityId is required");
	}

	if (!isSuperAdminRequest(req)) {
		const membership = await CommunityMember.findOne({ userId, communityId });
		if (!membership) {
			throw new ApiError(403, "You are not a member of this community");
		}
	}

	const messages = await Message.find({ communityId, deletedFor: { $ne: userId } })
		.populate({ path: "senderId", select: "name avatar" })
		.sort({ createdAt: 1 });

	return res
		.status(200)
		.json(new ApiResponse(200, "Community messages fetched successfully", messages));
});


// 2️⃣ createMessage (REST source of truth)
const createMessage = asyncHandler(async (req, res) => {
	const { text } = req.body || {};
	const { groupId } = req.params || {};

	const userId = await req.user?._id;
	if (!userId) {
		throw new ApiError(401, "Unauthorized");
	}

	if (!groupId) {
		throw new ApiError(400, "groupId is required");
	}

	const textValid = typeof text === "string" && text.trim().length > 0;
	const localPath = req.file?.path;
	const mime = req.file?.mimetype;
	const hasMedia = Boolean(localPath && mime);

	if (!textValid && !hasMedia) {
		throw new ApiError(400, "Message text or media is required");
	}

	// Verify membership
	if (!isSuperAdminRequest(req)) {
		const membership = await GroupMember.findOne({ userId, groupId });
		if (!membership) {
			throw new ApiError(403, "You are not a member of this group");
		}
	}

	let mediaUrl;
	let mediaType;
	let mediaPublicId;
	let mediaResourceType;
	if (hasMedia) {
		if (mime.startsWith("image/")) mediaType = "image";
		else if (mime.startsWith("video/")) mediaType = "video";
		else throw new ApiError(400, "Only image or video media are supported");

		const uploaded = await uploadOnCloudinary(localPath);
		if (!uploaded?.url) throw new ApiError(500, "Error while uploading media");
		mediaUrl = uploaded.url;
		mediaPublicId = uploaded.public_id;
		mediaResourceType = uploaded.resource_type || mediaType;
	}

	let message = await Message.create({
		groupId,
		senderId: userId,
		...(textValid ? { text: text.trim() } : {}),
		...(mediaUrl ? { mediaUrl, mediaType, mediaPublicId, mediaResourceType } : {}),
	});

	message = await message.populate({ path: "senderId", select: "name avatar" });

	// Emit newMessage to group room (non-blocking)
	try {
		const io = getIO();
		const payloadOut = { groupId: String(groupId), message };
		io.to(String(groupId)).emit("newMessage", payloadOut);
		await emitToGroupMembers(io, groupId, "newMessage", payloadOut);
	} catch (_) {
		// ignore socket errors
	}

	return res
		.status(201)
		.json(new ApiResponse(201, "Message created", message));
});


// 2️⃣b createCommunityMessage (REST source of truth)
const createCommunityMessage = asyncHandler(async (req, res) => {
	const { text } = req.body || {};
	const { communityId } = req.params || {};

	const userId = await req.user?._id;
	if (!userId) {
		throw new ApiError(401, "Unauthorized");
	}

	if (!communityId) {
		throw new ApiError(400, "communityId is required");
	}

	const textValid = typeof text === "string" && text.trim().length > 0;
	const localPath = req.file?.path;
	const mime = req.file?.mimetype;
	const hasMedia = Boolean(localPath && mime);

	if (!textValid && !hasMedia) {
		throw new ApiError(400, "Message text or media is required");
	}

	if (!isSuperAdminRequest(req)) {
		const membership = await CommunityMember.findOne({ userId, communityId });
		if (!membership) {
			throw new ApiError(403, "You are not a member of this community");
		}
	}

	let mediaUrl;
	let mediaType;
	let mediaPublicId;
	let mediaResourceType;
	if (hasMedia) {
		if (mime.startsWith("image/")) mediaType = "image";
		else if (mime.startsWith("video/")) mediaType = "video";
		else throw new ApiError(400, "Only image or video media are supported");

		const uploaded = await uploadOnCloudinary(localPath);
		if (!uploaded?.url) throw new ApiError(500, "Error while uploading media");
		mediaUrl = uploaded.url;
		mediaPublicId = uploaded.public_id;
		mediaResourceType = uploaded.resource_type || mediaType;
	}

	let message = await Message.create({
		communityId,
		senderId: userId,
		...(textValid ? { text: text.trim() } : {}),
		...(mediaUrl ? { mediaUrl, mediaType, mediaPublicId, mediaResourceType } : {}),
	});

	message = await message.populate({ path: "senderId", select: "name avatar" });

	try {
		const io = getIO();
		const payloadOut = { communityId: String(communityId), message };
		io.to(String(communityId)).emit("newMessage", payloadOut);
		await emitToCommunityMembers(io, communityId, "newMessage", payloadOut);
	} catch (_) {
		// ignore socket errors
	}

	return res
		.status(201)
		.json(new ApiResponse(201, "Community message created", message));
});


const deleteMessageForMe = asyncHandler(async (req, res) => {
	const { messageId } = req.params || {};
	const userId = await req.user?._id;
	if (!userId) throw new ApiError(401, "Unauthorized");
	if (!messageId) throw new ApiError(400, "messageId is required");

	const message = await Message.findById(messageId);
	if (!message) throw new ApiError(404, "Message not found");

	// Sender-only rule
	if (!isSuperAdminRequest(req) && String(message.senderId) !== String(userId)) {
		throw new ApiError(403, "Only the sender can delete this message");
	}

	// Verify membership (defense-in-depth)
	if (!isSuperAdminRequest(req)) {
		if (message.groupId) {
			const membership = await GroupMember.findOne({ userId, groupId: message.groupId });
			if (!membership) throw new ApiError(403, "You are not a member of this group");
		}
		if (message.communityId) {
			const membership = await CommunityMember.findOne({ userId, communityId: message.communityId });
			if (!membership) throw new ApiError(403, "You are not a member of this community");
		}
	}

	const updated = await Message.findByIdAndUpdate(
		messageId,
		{ $addToSet: { deletedFor: userId } },
		{ new: true }
	).populate({ path: "senderId", select: "name avatar" });

	return res.status(200).json(new ApiResponse(200, "Message deleted for you", updated));
});


const deleteMessageForEveryone = asyncHandler(async (req, res) => {
	const { messageId } = req.params || {};
	const userId = await req.user?._id;
	if (!userId) throw new ApiError(401, "Unauthorized");
	if (!messageId) throw new ApiError(400, "messageId is required");

	const message = await Message.findById(messageId);
	if (!message) throw new ApiError(404, "Message not found");

	// Sender-only rule
	if (!isSuperAdminRequest(req) && String(message.senderId) !== String(userId)) {
		throw new ApiError(403, "Only the sender can delete this message");
	}

	// Verify membership
	if (!isSuperAdminRequest(req)) {
		if (message.groupId) {
			const membership = await GroupMember.findOne({ userId, groupId: message.groupId });
			if (!membership) throw new ApiError(403, "You are not a member of this group");
		}
		if (message.communityId) {
			const membership = await CommunityMember.findOne({ userId, communityId: message.communityId });
			if (!membership) throw new ApiError(403, "You are not a member of this community");
		}
	}

	// 24h window
	if (!isSuperAdminRequest(req)) {
		const createdAt = message.createdAt ? new Date(message.createdAt).getTime() : 0;
		if (!createdAt || Date.now() - createdAt > DELETE_FOR_EVERYONE_WINDOW_MS) {
			throw new ApiError(403, "Delete for everyone is only allowed within 24 hours");
		}
	}

	// Delete media from Cloudinary (best-effort)
	try {
		if (message.mediaPublicId) {
			await deleteFromCloudinaryByPublicId(message.mediaPublicId, message.mediaResourceType || message.mediaType);
		} else if (message.mediaUrl) {
			await deleteFromCloudinaryByUrl(message.mediaUrl, message.mediaResourceType || message.mediaType || "auto");
		}
	} catch (_) {
		// ignore cloudinary errors
	}

	const updated = await Message.findByIdAndUpdate(
		messageId,
		{
			$set: {
				isDeletedForEveryone: true,
				deletedForEveryoneAt: new Date(),
				deletedForEveryoneBy: userId,
				deletedFor: [],
			},
			$unset: {
				text: 1,
				mediaUrl: 1,
				mediaType: 1,
				mediaPublicId: 1,
				mediaResourceType: 1,
			},
		},
		{ new: true }
	).populate({ path: "senderId", select: "name avatar" });

	try {
		const io = getIO();
		const roomId = String(message.groupId || message.communityId);
		io.to(roomId).emit("messageUpdated", { roomId, message: updated });
	} catch (_) {
		// ignore socket errors
	}

	return res.status(200).json(new ApiResponse(200, "Message deleted for everyone", updated));
});

export {
	createMessage,
	getGroupMessages,
	getCommunityMessages,
	createCommunityMessage,
	deleteMessageForMe,
	deleteMessageForEveryone,
};