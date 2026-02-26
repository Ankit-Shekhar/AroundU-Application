import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import Post from "../models/post.model.js";
import GroupMember from "../models/groupMember.model.js";
import CommunityMember from "../models/communityMember.model.js";
import mongoose from "mongoose";
import { uploadOnCloudinary, deleteFromCloudinaryByPublicId, deleteFromCloudinaryByUrl } from "../utils/cloudinary.js";
import { getIO } from "../sockets/index.js";
import { emitToCommunityMembers, emitToGroupMembers } from "../utils/socketRooms.js";

function isSuperAdminRequest(req) {
  return req.user?.role === "superAdmin";
}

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
    if (!isSuperAdminRequest(req)) {
      const membership = await GroupMember.findOne({ userId, groupId });
      if (!membership) {
        throw new ApiError(403, "You are not a member of this group");
      }
    }
  }

  if (hasCommunity) {
    if (!isSuperAdminRequest(req)) {
      const membership = await CommunityMember.findOne({ userId, communityId });
      if (!membership) {
        throw new ApiError(403, "You are not a member of this community");
      }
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
    mediaPublicId: uploaded.public_id,
    mediaResourceType: uploaded.resource_type || mediaType,
    mediaType,
  });

  // Emit newPost to the room (non-blocking)
  try {
    const io = getIO();
    const roomId = String(hasGroup ? groupId : communityId);
    const payloadOut = hasGroup ? { groupId: String(groupId), post } : { communityId: String(communityId), post };
    io.to(roomId).emit("newPost", payloadOut);

    if (hasGroup) {
      await emitToGroupMembers(io, groupId, "newPost", payloadOut);
    } else {
      await emitToCommunityMembers(io, communityId, "newPost", payloadOut);
    }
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
    { $match: { groupId: groupObjectId, isDeletedForEveryone: { $ne: true } } },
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
    pipeline.unshift({ $match: { groupId: groupObjectId, isDeletedForEveryone: { $ne: true }, deletedFor: { $ne: userId } } });
    pipeline.splice(1, 1);
  }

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
    { $match: { communityId: communityObjectId, isDeletedForEveryone: { $ne: true } } },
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
    pipeline.unshift({ $match: { communityId: communityObjectId, isDeletedForEveryone: { $ne: true }, deletedFor: { $ne: userId } } });
    pipeline.splice(1, 1);
  }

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


const deletePostForMe = asyncHandler(async (req, res) => {
  const { postId } = req.params || {};
  const userId = await req.user?._id;
  if (!userId) throw new ApiError(401, "Unauthorized");
  if (!postId) throw new ApiError(400, "postId is required");

  const post = await Post.findById(postId);
  if (!post) throw new ApiError(404, "Post not found");

  if (!isSuperAdminRequest(req) && String(post.userId) !== String(userId)) {
    throw new ApiError(403, "Only the sender can delete this post");
  }

  // Verify membership
  if (!isSuperAdminRequest(req)) {
    if (post.groupId) {
      const membership = await GroupMember.findOne({ userId, groupId: post.groupId });
      if (!membership) throw new ApiError(403, "You are not a member of this group");
    }
    if (post.communityId) {
      const membership = await CommunityMember.findOne({ userId, communityId: post.communityId });
      if (!membership) throw new ApiError(403, "You are not a member of this community");
    }
  }

  const updated = await Post.findByIdAndUpdate(
    postId,
    { $addToSet: { deletedFor: userId } },
    { new: true }
  );

  return res.status(200).json(new ApiResponse(200, "Post deleted for you", updated));
});


const deletePostForEveryone = asyncHandler(async (req, res) => {
  const { postId } = req.params || {};
  const userId = await req.user?._id;
  if (!userId) throw new ApiError(401, "Unauthorized");
  if (!postId) throw new ApiError(400, "postId is required");

  const post = await Post.findById(postId);
  if (!post) throw new ApiError(404, "Post not found");

  if (!isSuperAdminRequest(req) && String(post.userId) !== String(userId)) {
    throw new ApiError(403, "Only the sender can delete this post");
  }

  // Verify membership
  if (!isSuperAdminRequest(req)) {
    if (post.groupId) {
      const membership = await GroupMember.findOne({ userId, groupId: post.groupId });
      if (!membership) throw new ApiError(403, "You are not a member of this group");
    }
    if (post.communityId) {
      const membership = await CommunityMember.findOne({ userId, communityId: post.communityId });
      if (!membership) throw new ApiError(403, "You are not a member of this community");
    }
  }

  // NOTE: For feeds, sender can delete for everyone anytime (no 24h window).

  // Delete media from Cloudinary (best-effort)
  try {
    if (post.mediaPublicId) {
      await deleteFromCloudinaryByPublicId(post.mediaPublicId, post.mediaResourceType || post.mediaType);
    } else if (post.mediaUrl) {
      await deleteFromCloudinaryByUrl(post.mediaUrl, post.mediaResourceType || post.mediaType || "auto");
    }
  } catch (_) {
    // ignore cloudinary errors
  }

  const updated = await Post.findByIdAndUpdate(
    postId,
    {
      $set: {
        isDeletedForEveryone: true,
        deletedForEveryoneAt: new Date(),
        deletedForEveryoneBy: userId,
        deletedFor: [],
      },
      $unset: {
        caption: 1,
        mediaUrl: 1,
        mediaType: 1,
        mediaPublicId: 1,
        mediaResourceType: 1,
      },
    },
    { new: true }
  );

  try {
    const io = getIO();
    const roomId = String(post.groupId || post.communityId);
    io.to(roomId).emit("postDeleted", { roomId, postId: String(postId) });
  } catch (_) {
    // ignore socket errors
  }

  return res.status(200).json(new ApiResponse(200, "Post deleted for everyone", updated));
});

export {
  createPost,
  getGroupPosts,
  getCommunityPosts,
  deletePostForMe,
  deletePostForEveryone,
};
