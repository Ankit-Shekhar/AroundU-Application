import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import CommunityMember from "../models/communityMember.model.js";
import { ensureDefaultCommunity } from "../utils/communities.js";

async function joinDefaultCommunityForUser({ category, userId }) {
  const community = await ensureDefaultCommunity(category);

  const existing = await CommunityMember.findOne({ userId, communityId: community._id });
  if (!existing) {
    await CommunityMember.create({ userId, communityId: community._id });
  }

  return community;
}

// 1️⃣ sports community
const getSportsCommunity = asyncHandler(async (_req, res) => {
  const community = await ensureDefaultCommunity("sports");
  return res.status(200).json(new ApiResponse(200, "Sports community", community));
});

// 2️⃣ fitness community
const getFitnessCommunity = asyncHandler(async (_req, res) => {
  const community = await ensureDefaultCommunity("fitness");
  return res.status(200).json(new ApiResponse(200, "Fitness community", community));
});

// 3️⃣ social causes community
const getSocialCommunity = asyncHandler(async (_req, res) => {
  const community = await ensureDefaultCommunity("social");
  return res.status(200).json(new ApiResponse(200, "Social causes community", community));
});

const joinCommunityByCategory = asyncHandler(async (req, res) => {
  const { category } = req.params || {};
  const userId = await req.user?._id;
  if (!userId) throw new ApiError(401, "Unauthorized");

  if (!category || !["sports", "fitness", "social"].includes(category)) {
    throw new ApiError(400, "Valid category is required (sports|fitness|social)");
  }

  const community = await joinDefaultCommunityForUser({ category, userId });
  return res.status(200).json(new ApiResponse(200, "Joined community", community));
});

const leaveCommunityByCategory = asyncHandler(async (req, res) => {
  const { category } = req.params || {};
  const userId = await req.user?._id;
  if (!userId) throw new ApiError(401, "Unauthorized");

  if (!category || !["sports", "fitness", "social"].includes(category)) {
    throw new ApiError(400, "Valid category is required (sports|fitness|social)");
  }

  const community = await ensureDefaultCommunity(category);
  await CommunityMember.deleteOne({ userId, communityId: community._id });

  return res.status(200).json(new ApiResponse(200, "Left community", {}));
});

const getMyCommunities = asyncHandler(async (req, res) => {
  const userId = await req.user?._id;
  if (!userId) throw new ApiError(401, "Unauthorized");

  const memberships = await CommunityMember.find({ userId }).populate({ path: "communityId" });
  const communities = memberships
    .map((m) => m.communityId)
    .filter(Boolean);

  return res.status(200).json(new ApiResponse(200, "My communities fetched", communities));
});

export {
  getSportsCommunity,
  getFitnessCommunity,
  getSocialCommunity,
  joinCommunityByCategory,
  leaveCommunityByCategory,
  getMyCommunities,
};
