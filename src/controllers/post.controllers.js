import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import Post from "../models/post.model.js";
import GroupMember from "../models/groupMember.model.js";
import mongoose from "mongoose";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { getIO } from "../sockets/index.js";

// 1️⃣ createPost
const createPost = asyncHandler(async (req, res) => {
  const { groupId, caption } = req.body || {};

  const userId = await req.user?._id;
  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  if (!groupId) {
    throw new ApiError(400, "groupId is required");
  }

  // Verify group membership
  const membership = await GroupMember.findOne({ userId, groupId });
  if (!membership) {
    throw new ApiError(403, "You are not a member of this group");
  }

  // Media from multer
  const localPath = req.file?.path;
  const mime = req.file?.mimetype;
  if (!localPath || !mime) {
    throw new ApiError(400, "Media file is required");
  }

  // Determine mediaType
  let mediaType;
  if (mime.startsWith("image/")) mediaType = "image";
  else if (mime.startsWith("video/")) mediaType = "video";
  else {
    throw new ApiError(400, "Only image or video media are supported");
  }

  // Upload to Cloudinary
  const uploaded = await uploadOnCloudinary(localPath);
  if (!uploaded?.url) {
    throw new ApiError(500, "Error while uploading media");
  }

  // Save post
  const post = await Post.create({
    groupId,
    userId,
    caption,
    mediaUrl: uploaded.url,
    mediaType,
  });

  // Emit newPost to the group's room (non-blocking)
  try {
    const io = getIO();
    io.to(String(groupId)).emit("newPost", { groupId: String(groupId), post });
  } catch (_) {
    // ignore socket errors
  }

  return res
    .status(201)
    .json(new ApiResponse(201, "Post created successfully", post));
});

// 2️⃣ getGroupPosts
const getGroupPosts = asyncHandler(async (req, res) => {
  const { groupId } = req.params || {};
  if (!groupId) {
    throw new ApiError(400, "groupId is required");
  }

  let groupObjectId;
  try {
    groupObjectId = new mongoose.Types.ObjectId(groupId);
  } catch (_) {
    throw new ApiError(400, "Invalid groupId");
  }

  // Aggregation: join likes, count likes, sort newest first
  const feed = await Post.aggregate([
    { $match: { groupId: groupObjectId } },
    {
      $lookup: {
        from: "likes",
        localField: "_id",
        foreignField: "postId",
        as: "likes",
      },
    },
    { $addFields: { likesCount: { $size: "$likes" } } },
    { $project: { likes: 0 } },
    { $sort: { createdAt: -1 } },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, "Group feed fetched", feed));
});

export { createPost, getGroupPosts };
