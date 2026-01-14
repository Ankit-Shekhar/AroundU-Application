import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import Message from "../models/message.model.js";
import GroupMember from "../models/groupMember.model.js";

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
	const messages = await Message.find({ groupId }).sort({ createdAt: 1 });

	return res
		.status(200)
		.json(new ApiResponse(200, messages, "Messages fetched successfully"));
});

export { getGroupMessages };