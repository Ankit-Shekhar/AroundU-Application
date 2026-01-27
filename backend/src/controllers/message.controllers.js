import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import Message from "../models/message.model.js";
import GroupMember from "../models/groupMember.model.js";
import CommunityMember from "../models/communityMember.model.js";
import { getIO } from "../sockets/index.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";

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
	const membership = await GroupMember.findOne({ userId, groupId });
	if (!membership) {
		throw new ApiError(403, "You are not a member of this group");
	}

	// Fetch messages sorted ascending by time
	const messages = await Message.find({ groupId })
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

	const membership = await CommunityMember.findOne({ userId, communityId });
	if (!membership) {
		throw new ApiError(403, "You are not a member of this community");
	}

	const messages = await Message.find({ communityId })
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
	const membership = await GroupMember.findOne({ userId, groupId });
	if (!membership) {
		throw new ApiError(403, "You are not a member of this group");
	}

	let mediaUrl;
	let mediaType;
	if (hasMedia) {
		if (mime.startsWith("image/")) mediaType = "image";
		else if (mime.startsWith("video/")) mediaType = "video";
		else throw new ApiError(400, "Only image or video media are supported");

		const uploaded = await uploadOnCloudinary(localPath);
		if (!uploaded?.url) throw new ApiError(500, "Error while uploading media");
		mediaUrl = uploaded.url;
	}

	let message = await Message.create({
		groupId,
		senderId: userId,
		...(textValid ? { text: text.trim() } : {}),
		...(mediaUrl ? { mediaUrl, mediaType } : {}),
	});

	message = await message.populate({ path: "senderId", select: "name avatar" });

	// Emit newMessage to group room (non-blocking)
	try {
		const io = getIO();
		io.to(String(groupId)).emit("newMessage", { groupId: String(groupId), message });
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

	const membership = await CommunityMember.findOne({ userId, communityId });
	if (!membership) {
		throw new ApiError(403, "You are not a member of this community");
	}

	let mediaUrl;
	let mediaType;
	if (hasMedia) {
		if (mime.startsWith("image/")) mediaType = "image";
		else if (mime.startsWith("video/")) mediaType = "video";
		else throw new ApiError(400, "Only image or video media are supported");

		const uploaded = await uploadOnCloudinary(localPath);
		if (!uploaded?.url) throw new ApiError(500, "Error while uploading media");
		mediaUrl = uploaded.url;
	}

	let message = await Message.create({
		communityId,
		senderId: userId,
		...(textValid ? { text: text.trim() } : {}),
		...(mediaUrl ? { mediaUrl, mediaType } : {}),
	});

	message = await message.populate({ path: "senderId", select: "name avatar" });

	try {
		const io = getIO();
		io.to(String(communityId)).emit("newMessage", { communityId: String(communityId), message });
	} catch (_) {
		// ignore socket errors
	}

	return res
		.status(201)
		.json(new ApiResponse(201, "Community message created", message));
});

export { createMessage, getGroupMessages, getCommunityMessages, createCommunityMessage };