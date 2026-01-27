import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import Group from "../models/group.model.js";
import GroupMember from "../models/groupMember.model.js";
import Community from "../models/community.model.js";
import CommunityMember from "../models/communityMember.model.js";
import { ensureDefaultCommunity } from "../utils/communities.js";

// 1️⃣ joinGroup
const joinGroup = asyncHandler(async (req, res) => {
	const { groupId } = req.body || {};

	const userId = await req.user?._id;
	if (!userId) {
		throw new ApiError(401, "Unauthorized");
	}

	if (!groupId) {
		throw new ApiError(400, "groupId is required");
	}

	const group = await Group.findById(groupId);
	if (!group) {
		throw new ApiError(404, "Group not found");
	}

	const existing = await GroupMember.findOne({ userId, groupId: groupId });
	if (existing) {
		throw new ApiError(409, "Already a member of this group");
	}

	const membership = await GroupMember.create({ userId, groupId: groupId });

	// Auto-join the category's default community as well
	const category = group?.category;
	if (category && ["sports", "fitness", "social"].includes(category)) {
		const community = await ensureDefaultCommunity(category);
		await Community.updateOne({ _id: community._id }, { $addToSet: { groups: group._id } });
		const existingCommunityMembership = await CommunityMember.findOne({ userId, communityId: community._id });
		if (!existingCommunityMembership) {
			await CommunityMember.create({ userId, communityId: community._id });
		}
	}

	// Increment member count (noop if schema does not define the field)
	await Group.updateOne({ _id: groupId }, { $inc: { memberCount: 1 } });

	return res
		.status(201)
		.json(new ApiResponse(201, "Joined group successfully", { membershipId: membership._id }));
});

// 2️⃣ leaveGroup
const leaveGroup = asyncHandler(async (req, res) => {
	const { groupId } = req.params || {};

	const userId = await req.user?._id;
	if (!userId) {
		throw new ApiError(401, "Unauthorized");
	}

	if (!groupId) {
		throw new ApiError(400, "groupId is required");
	}

	const existing = await GroupMember.findOne({ userId, groupId: groupId });
	if (!existing) {
		throw new ApiError(404, "Membership not found");
	}

	await GroupMember.deleteOne({ _id: existing._id });

	// Decrement member count (noop if schema does not define the field)
	await Group.updateOne({ _id: groupId }, { $inc: { memberCount: -1 } });

	return res
		.status(200)
		.json(new ApiResponse(200, "Left group successfully", {}));
});

// 3️⃣ getMyGroups
const getMyGroups = asyncHandler(async (req, res) => {
	const userId = await req.user?._id;
	if (!userId) {
		throw new ApiError(401, "Unauthorized");
	}

	const memberships = await GroupMember.find({ userId }).populate({ path: "groupId" });
	const groups = memberships
		.map((m) => m.groupId)
		.filter(Boolean);

	return res
		.status(200)
		.json(new ApiResponse(200, "Groups fetched successfully", groups));
});

export { joinGroup, leaveGroup, getMyGroups };