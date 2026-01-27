import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import Post from "../models/post.model.js";
import GroupMember from "../models/groupMember.model.js";
import CommunityMember from "../models/communityMember.model.js";
import mongoose from "mongoose";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { getIO } from "../sockets/index.js";

// 1️⃣ createPost
const createPost = asyncHandler(async (req, res) => {
  const { groupId, communityId, caption } = req.body || {};

  const userId = await req.user?._id;
  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  const hasGroup = Boolean(groupId);
  const hasCommunity = Boolean(communityId);
  if (!hasGroup && !hasCommunity) {
    throw new ApiError(400, "groupId or communityId is required");
  }
  if (hasGroup && hasCommunity) {
    throw new ApiError(400, "Provide only one: groupId or communityId");
  }

  if (hasGroup) {
    const membership = await GroupMember.findOne({ userId, groupId });
    if (!membership) {
      throw new ApiError(403, "You are not a member of this group");
    }
  }

  if (hasCommunity) {
    const membership = await CommunityMember.findOne({ userId, communityId });
    if (!membership) {
      throw new ApiError(403, "You are not a member of this community");
    }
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
    ...(hasGroup ? { groupId } : {}),
    ...(hasCommunity ? { communityId } : {}),
    userId,
    caption,
    mediaUrl: uploaded.url,
    mediaType,
  });

  // Emit newPost to the room (non-blocking)
  try {
    const io = getIO();
    const roomId = String(hasGroup ? groupId : communityId);
    io.to(roomId).emit(
      "newPost",
      hasGroup ? { groupId: String(groupId), post } : { communityId: String(communityId), post }
    );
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

  const userId = req.user?._id || null;

  let groupObjectId;
  try {
    groupObjectId = new mongoose.Types.ObjectId(groupId);
  } catch (_) {
    throw new ApiError(400, "Invalid groupId");
  }

  // Aggregation: join likes, count likes, compute isLikedByMe (if authed), sort newest first
  const pipeline = [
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
  ];

  if (userId) {
    pipeline.push(
      {
        $lookup: {
          from: "likes",
          let: { postId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$postId", "$$postId"] },
                    { $eq: ["$userId", userId] },
                  ],
                },
              },
            },
            { $limit: 1 },
          ],
          as: "myLike",
        },
      },
      { $addFields: { isLikedByMe: { $gt: [{ $size: "$myLike" }, 0] } } },
      { $project: { myLike: 0 } }
    );
  } else {
    pipeline.push({ $addFields: { isLikedByMe: false } });
  }

  pipeline.push({ $project: { likes: 0 } }, { $sort: { createdAt: -1 } });

  const feed = await Post.aggregate(pipeline);

  return res
    .status(200)
    .json(new ApiResponse(200, "Group feed fetched", feed));
});


// 3️⃣ getCommunityPosts
const getCommunityPosts = asyncHandler(async (req, res) => {
  const { communityId } = req.params || {};
  if (!communityId) {
    throw new ApiError(400, "communityId is required");
  }

  const userId = req.user?._id || null;

  let communityObjectId;
  try {
    communityObjectId = new mongoose.Types.ObjectId(communityId);
  } catch (_) {
    throw new ApiError(400, "Invalid communityId");
  }

  const pipeline = [
    { $match: { communityId: communityObjectId } },
    {
      $lookup: {
        from: "likes",
        localField: "_id",
        foreignField: "postId",
        as: "likes",
      },
    },
    { $addFields: { likesCount: { $size: "$likes" } } },
  ];

  if (userId) {
    pipeline.push(
      {
        $lookup: {
          from: "likes",
          let: { postId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$postId", "$$postId"] },
                    { $eq: ["$userId", userId] },
                  ],
                },
              },
            },
            { $limit: 1 },
          ],
          as: "myLike",
        },
      },
      { $addFields: { isLikedByMe: { $gt: [{ $size: "$myLike" }, 0] } } },
      { $project: { myLike: 0 } }
    );
  } else {
    pipeline.push({ $addFields: { isLikedByMe: false } });
  }

  pipeline.push({ $project: { likes: 0 } }, { $sort: { createdAt: -1 } });

  const feed = await Post.aggregate(pipeline);

  return res
    .status(200)
    .json(new ApiResponse(200, "Community feed fetched", feed));
});

export { createPost, getGroupPosts, getCommunityPosts };
