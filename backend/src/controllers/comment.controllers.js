import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import mongoose from "mongoose";
import Post from "../models/post.model.js";
import { Comment } from "../models/comment.model.js";
import GroupMember from "../models/groupMember.model.js";
import CommunityMember from "../models/communityMember.model.js";
import { getIO } from "../sockets/index.js";

// 1️⃣ addComment
const addComment = asyncHandler(async (req, res) => {
  const { postId, text } = req.body || {};

  const userId = await req.user?._id;
  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  const textValid = typeof text === "string" && text.trim().length > 0;
  if (!textValid) {
    throw new ApiError(400, "Comment text is required");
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

  const post = await Post.findById(postObjectId);
  if (!post) {
    throw new ApiError(404, "Post not found");
  }

  // Ensure commenter can access the post's parent
  if (post.groupId) {
    const isMember = await GroupMember.exists({ userId, groupId: post.groupId });
    if (!isMember) throw new ApiError(403, "You are not a member of this group");
  }
  if (post.communityId) {
    const isMember = await CommunityMember.exists({ userId, communityId: post.communityId });
    if (!isMember) throw new ApiError(403, "You are not a member of this community");
  }
  if (!post.groupId && !post.communityId) {
    throw new ApiError(400, "Post is not linked to a group or community");
  }

  const comment = await Comment.create({
    postId: postObjectId,
    userId,
    text: text.trim(),
  });

  // Optional: emit newComment to the group's room
  try {
    const io = getIO();
    const roomId = String(post.groupId || post.communityId);
    io.to(roomId).emit("newComment", {
      postId: String(postId),
      comment,
      ...(post.groupId ? { groupId: String(post.groupId) } : {}),
      ...(post.communityId ? { communityId: String(post.communityId) } : {}),
    });
  } catch (_) {
    // ignore socket errors
  }

  return res
    .status(201)
    .json(new ApiResponse(201, "Comment added successfully", comment));
});

// 2️⃣ getPostComments
const getPostComments = asyncHandler(async (req, res) => {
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

  const comments = await Comment.find({ postId: postObjectId })
    .populate({ path: "userId", select: "name avatar" })
    .sort({ createdAt: 1 });

  return res
    .status(200)
    .json(new ApiResponse(200, "Comments fetched successfully", comments));
});

export { addComment, getPostComments };
