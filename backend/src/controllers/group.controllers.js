import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import Group from "../models/group.model.js";
import GroupMember from "../models/groupMember.model.js";
import Community from "../models/community.model.js";
import Post from "../models/post.model.js";
import Message from "../models/message.model.js";
import Meeting from "../models/meetings.model.js";
import { Like } from "../models/like.model.js";
import { Comment } from "../models/comment.model.js";
import { User } from "../models/user.model.js";
import CommunityMember from "../models/communityMember.model.js";
import { ensureDefaultCommunity } from "../utils/communities.js";

// 1️⃣ createGroup
const createGroup = asyncHandler(async (req, res) => {
  const { name, category, subCategory, description, latitude, longitude, radiusKm, radius } = req.body || {};

  // Validate required fields
  const nameValid = typeof name === "string" && name.trim().length > 0;
  const categoryValid = typeof category === "string" && ["sports", "fitness", "social"].includes(category);
  const subCategoryValid = typeof subCategory === "string" && subCategory.trim().length > 0;
  const lat = parseFloat(latitude);
  const lon = parseFloat(longitude);
  const latValid = Number.isFinite(lat);
  const lonValid = Number.isFinite(lon);
  if (!nameValid || !categoryValid || !subCategoryValid || !latValid || !lonValid) {
    throw new ApiError(400, "Name, category, subCategory, latitude, and longitude are required");
  }

  // radius optional.
  // Preferred input: radiusKm (kilometers) from the client.
  // Back-compat: radius (meters).
  let radiusValue;
  if (radiusKm !== undefined) {
    const rKm = parseFloat(radiusKm);
    if (!Number.isFinite(rKm) || rKm <= 0) {
      throw new ApiError(400, "Radius must be a positive number in km");
    }
    radiusValue = rKm * 1000;
  } else if (radius !== undefined) {
    const r = parseFloat(radius);
    if (!Number.isFinite(r) || r <= 0) {
      throw new ApiError(400, "Radius must be a positive number in meters");
    }
    radiusValue = r;
  }

  const creatorId = await req.user?._id;
  if (!creatorId) {
    throw new ApiError(401, "Unauthorized");
  }

  // Create group with GeoJSON location
  const group = await Group.create({
    name: name.trim(),
    category,
    subCategory: subCategory.trim(),
    description,
    createdBy: creatorId,
    location: {
      type: "Point",
      coordinates: [lon, lat],
    },
    ...(radiusValue ? { radius: radiusValue } : {}),
  });


  // Insert creator into GroupMember
  await GroupMember.create({ userId: creatorId, groupId: group._id });

  // Ensure default community exists and link group + creator to it
  const community = await ensureDefaultCommunity(category);
  // Add group to community (idempotent)
  await Community.updateOne(
    { _id: community._id },
    { $addToSet: { groups: group._id } }
  );
  // Join creator to community (idempotent)
  const already = await CommunityMember.findOne({ userId: creatorId, communityId: community._id });
  if (!already) {
    await CommunityMember.create({ userId: creatorId, communityId: community._id });
  }

  const createdGroup = await Group.findById(group._id);

  return res
    .status(201)
    .json(new ApiResponse(201, "Group created successfully", createdGroup));
});

// 2️⃣ updateGroupLocation
// PATCH /api/v1/group/:groupId/update-location
const updateGroupLocation = asyncHandler(async (req, res) => {
  const { groupId } = req.params || {};
  const { latitude, longitude } = req.body || {};

  const userId = await req.user?._id;
  if (!userId) throw new ApiError(401, "Unauthorized");

  if (!groupId) throw new ApiError(400, "groupId is required");

  const lat = parseFloat(latitude);
  const lon = parseFloat(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new ApiError(400, "Valid latitude and longitude are required");
  }

  const group = await Group.findById(groupId).select("createdBy category subCategory location");
  if (!group) throw new ApiError(404, "Group not found");

  const role = String(req.user?.role || "");
  const isSuperAdmin = role === "superAdmin";
  const isOwner = String(group.createdBy || "") === String(userId);
  if (!isOwner && !isSuperAdmin) {
    throw new ApiError(403, "Only the group creator can update location");
  }

  await Group.updateOne(
    { _id: groupId },
    {
      $set: {
        location: {
          type: "Point",
          coordinates: [lon, lat],
        },
      },
    }
  );

  const updated = await Group.findById(groupId);
  return res.status(200).json(new ApiResponse(200, "Group location updated", updated));
});


// 3️⃣ getNearbyGroups
const getNearbyGroups = asyncHandler(async (req, res) => {
  const { radius } = req.query || {};

  const radiusKm = parseFloat(radius);
  const radiusValid = Number.isFinite(radiusKm) && radiusKm > 0;
  if (!radiusValid) {
    throw new ApiError(400, "Valid radius (km) is required");
  }

  const userId = await req.user?._id;
  if (!userId) {
    throw new ApiError(401, "Unauthorized");
  }

  const user = await User.findById(userId).select("location");
  const coords = user?.location?.coordinates;
  const coordsValid = Array.isArray(coords) && coords.length === 2 &&
    Number.isFinite(Number(coords[0])) && Number.isFinite(Number(coords[1]));
  if (!coordsValid) {
    throw new ApiError(400, "User location not set");
  }

  // Convert km to meters
  const maxDistanceMeters = Math.round(radiusKm * 1000);

  // Run geospatial query for nearby groups.
  // Also enforce per-group radius: only return groups where user distance <= group.radius (meters).
  const nearbyGroups = await Group.aggregate([
    {
      $geoNear: {
        near: { type: "Point", coordinates: coords },
        distanceField: "distance",
        spherical: true,
        maxDistance: maxDistanceMeters,
        query: {},
      },
    },
    {
      $match: {
        $expr: {
          $lte: ["$distance", { $ifNull: ["$radius", 1000] }],
        },
      },
    },
    {
      $project: {
        distance: 0,
      },
    },
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, "Nearby groups fetched", nearbyGroups));
});

// 4️⃣ deleteGroup
// DELETE /api/v1/group/:groupId/delete-group
const deleteGroup = asyncHandler(async (req, res) => {
  const { groupId } = req.params || {};
  const userId = await req.user?._id;

  if (!userId) throw new ApiError(401, "Unauthorized");
  if (!groupId) throw new ApiError(400, "groupId is required");

  const group = await Group.findById(groupId).select("createdBy isDefault");
  if (!group) throw new ApiError(404, "Group not found");

  const role = String(req.user?.role || "");
  const isSuperAdmin = role === "superAdmin";
  const isOwner = String(group.createdBy || "") === String(userId);
  if (!isOwner && !isSuperAdmin) {
    throw new ApiError(403, "Only the group creator or super admin can delete this group");
  }
  if (group.isDefault && !isSuperAdmin) {
    throw new ApiError(403, "Default groups can only be deleted by super admin");
  }

  // Cascade cleanup to avoid orphaned data.
  // Note: media cleanup (Cloudinary) is not performed here.
  const posts = await Post.find({ groupId: group._id }).select("_id");
  const postIds = posts.map((p) => p._id);

  await Promise.all([
    Community.updateMany({ groups: group._id }, { $pull: { groups: group._id } }),
    GroupMember.deleteMany({ groupId: group._id }),
    Meeting.deleteMany({ groupId: group._id }),
    Message.deleteMany({ groupId: group._id }),
    Post.deleteMany({ groupId: group._id }),
    postIds.length ? Like.deleteMany({ postId: { $in: postIds } }) : Promise.resolve(),
    postIds.length ? Comment.deleteMany({ postId: { $in: postIds } }) : Promise.resolve(),
    Group.deleteOne({ _id: group._id }),
  ]);

  return res.status(200).json(new ApiResponse(200, "Group deleted"));
});

export {
  createGroup,
  getNearbyGroups,
  updateGroupLocation,
  deleteGroup
};