// TODO : try to use aggregation pipelines for "getLikeCount" controller.

import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";
import { Like } from "../models/like.model.js";
import Post from "../models/post.model.js";
import GroupMember from "../models/groupMember.model.js";
import CommunityMember from "../models/communityMember.model.js";
import { getIO } from "../sockets/index.js";

// 1️⃣ toggleLike
const toggleLike = asyncHandler(async (req, res) => {
  const { postId } = req.body || {};

  const userId = await req.user?._id;
  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  if (!postId) {
    throw new ApiError(400, "postId is required");
  }

  let postObjectId;
  try {
    postObjectId = new mongoose.Types.ObjectId(postId);
  } catch (_) {
    throw new ApiError(400, "Invalid postId");
  }

  const post = await Post.findById(postObjectId).select("groupId communityId");
  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  const parentGroupId = post?.groupId ? String(post.groupId) : null;
  const parentCommunityId = post?.communityId ? String(post.communityId) : null;
  if (!parentGroupId && !parentCommunityId) {
    throw new ApiError(400, "Post is not linked to a group or community");
  }

  if (parentGroupId) {
    const isMember = await GroupMember.exists({ userId, groupId: post.groupId });
    if (!isMember) throw new ApiError(403, "You are not a member of this group");
  }

  if (parentCommunityId) {
    const isMember = await CommunityMember.exists({ userId, communityId: post.communityId });
    if (!isMember) throw new ApiError(403, "You are not a member of this community");
  }

  const existing = await Like.findOne({ postId: postObjectId, userId });
  let isLikedByMe;
  if (existing) {
    await Like.deleteOne({ _id: existing._id });
    isLikedByMe = false;
  } else {
    await Like.create({ postId: postObjectId, userId });
    isLikedByMe = true;
  }

  const count = await Like.countDocuments({ postId: postObjectId });

  // Emit postLiked to the room
  try {
    const io = getIO();
    const roomId = parentGroupId || parentCommunityId;
    io.to(String(roomId)).emit("postLiked", {
      postId: String(postId),
      likesCount: count,
      ...(parentGroupId ? { groupId: parentGroupId } : {}),
      ...(parentCommunityId ? { communityId: parentCommunityId } : {}),
    });
  } catch (_) {
    // ignore socket errors
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "Like state updated", { likesCount: count, isLikedByMe }));
});

// 2️⃣ getLikeCount
// remove this logic with aggregation pipeline later
const getLikeCount = asyncHandler(async (req, res) => {
  const { postId } = req.params || {};
  if (!postId) {
    throw new ApiError(400, "postId is required");
  }

  let postObjectId;
  try {
    postObjectId = new mongoose.Types.ObjectId(postId);
  } catch (_) {
    throw new ApiError(400, "Invalid postId");
  }

  const count = await Like.countDocuments({ postId: postObjectId });

  return res
    .status(200)
    .json(new ApiResponse(200, "Like count fetched", { likesCount: count }));
});

export { toggleLike, getLikeCount };
