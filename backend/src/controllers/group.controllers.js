import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import Group from "../models/group.model.js";
import GroupMember from "../models/groupMember.model.js";
import Community from "../models/community.model.js";
import { User } from "../models/user.model.js";
import CommunityMember from "../models/communityMember.model.js";
import { ensureDefaultCommunity } from "../utils/communities.js";

// 1️⃣ createGroup
const createGroup = asyncHandler(async (req, res) => {
  const { name, category, description, latitude, longitude, radius } = req.body || {};

  // Validate required fields
  const nameValid = typeof name === "string" && name.trim().length > 0;
  const categoryValid = typeof category === "string" && ["sports", "fitness", "social"].includes(category);
  const lat = parseFloat(latitude);
  const lon = parseFloat(longitude);
  const latValid = Number.isFinite(lat);
  const lonValid = Number.isFinite(lon);
  if (!nameValid || !categoryValid || !latValid || !lonValid) {
    throw new ApiError(400, "Name, category, latitude, and longitude are required");
  }

  // radius optional (meters). If provided, validate numeric
  let radiusValue;
  if (radius !== undefined) {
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

  // Run geospatial query for nearby groups
  const nearbyGroups = await Group.find({
    location: {
      $near: {
        $geometry: { type: "Point", coordinates: coords },
        $maxDistance: maxDistanceMeters,
      },
    },
  });

  return res
    .status(200)
    .json(new ApiResponse(200, "Nearby groups fetched", nearbyGroups));
});

export {
  createGroup,
  getNearbyGroups
};