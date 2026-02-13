import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiErrors.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import MatchSession from "../models/matchSession.model.js";
import { User } from "../models/user.model.js";
import Group from "../models/group.model.js";
import GroupMember from "../models/groupMember.model.js";
import Community from "../models/community.model.js";
import CommunityMember from "../models/communityMember.model.js";
import { ensureDefaultCommunity } from "../utils/communities.js";

const MATCH_WAIT_MS = 60 * 1000;
const MIN_MATCH_SIZE = 5;
const AUTO_GROUP_RADIUS = 2000; // meters
const CATEGORY_LABELS = {
  sports: "Sports",
  fitness: "Fitness",
  social: "Social Causes",
};

function buildSessionPayload(session) {
  if (!session) return null;
  const now = new Date();
  const expiresAt = session.expiresAt ? new Date(session.expiresAt) : null;
  const timeLeftSeconds = expiresAt
    ? Math.max(0, Math.round((expiresAt.getTime() - now.getTime()) / 1000))
    : 0;
  const users = Array.isArray(session.users)
    ? session.users.map((user) => ({
        userId: String(user.userId),
        name: user.name,
        location: user.location,
        joinedAt: user.joinedAt,
      }))
    : [];
  const configOwner = users.find((u) => String(u.userId) === String(session.configOwnerId));
  const groupDoc = session.groupId && typeof session.groupId === "object" ? session.groupId : null;

  return {
    sessionId: String(session._id),
    status: session.status,
    isFinalizing: session.status === "processing",
    isFallback: session.status === "expired",
    expiresAt: expiresAt ? expiresAt.toISOString() : null,
    timeLeftSeconds,
    requiredCount: MIN_MATCH_SIZE,
    userCount: users.length,
    neededCount: Math.max(0, MIN_MATCH_SIZE - users.length),
    category: session.category,
    subCategory: session.subCategory,
    users,
    configOwnerId: session.configOwnerId ? String(session.configOwnerId) : null,
    configOwnerName: configOwner?.name || null,
    matchedAt: session.matchedAt,
    group: groupDoc
      ? {
          id: String(groupDoc._id),
          name: groupDoc.name,
          category: groupDoc.category,
          subCategory: groupDoc.subCategory,
        }
      : null,
  };
}

async function expireOldSessions() {
  const now = new Date();
  await MatchSession.updateMany(
    { status: "waiting", expiresAt: { $lte: now } },
    { $set: { status: "expired" } }
  );
}

async function finalizeMatchSession(session) {
  if (!session) return null;
  if (session.status !== "waiting") {
    return MatchSession.findById(session._id).populate("groupId");
  }
  if ((session.users?.length || 0) < MIN_MATCH_SIZE) {
    return MatchSession.findById(session._id).populate("groupId");
  }
  const now = new Date();
  const locked = await MatchSession.findOneAndUpdate(
    {
      _id: session._id,
      status: "waiting",
      expiresAt: { $gt: now },
    },
    { $set: { status: "processing" } },
    { new: true }
  );
  if (!locked) {
    return MatchSession.findById(session._id).populate("groupId");
  }

  const coords = locked.users
    .map((user) => user.location?.coordinates)
    .filter((pt) => Array.isArray(pt) && pt.length === 2)
    .map((pt) => ({ lat: Number(pt[1]), lon: Number(pt[0]) }))
    .filter((pt) => Number.isFinite(pt.lat) && Number.isFinite(pt.lon));

  if (coords.length === 0) {
    await MatchSession.updateOne(
      { _id: locked._id },
      { $set: { status: "expired", expiresAt: new Date() } }
    );
    return MatchSession.findById(locked._id).populate("groupId");
  }

  const avgLat = coords.reduce((sum, cur) => sum + cur.lat, 0) / coords.length;
  const avgLon = coords.reduce((sum, cur) => sum + cur.lon, 0) / coords.length;
  const configOwner = locked.users[Math.floor(Math.random() * locked.users.length)];

  const group = await Group.create({
    name: `AroundU Match · ${configOwner.name || "New Crew"}`,
    category: locked.category,
    subCategory: locked.subCategory,
    description: `Auto-generated group for ${locked.subCategory || locked.category}`,
    createdBy: configOwner.userId,
    location: {
      type: "Point",
      coordinates: [avgLon, avgLat],
    },
    radius: AUTO_GROUP_RADIUS,
  });

  await GroupMember.insertMany(
    locked.users.map((member) => ({ userId: member.userId, groupId: group._id }))
  );

  const community = await ensureDefaultCommunity(locked.category);
  await Community.updateOne({ _id: community._id }, { $addToSet: { groups: group._id } });

  await Promise.all(
    locked.users.map((member) =>
      CommunityMember.updateOne(
        { userId: member.userId, communityId: community._id },
        { $setOnInsert: { userId: member.userId, communityId: community._id } },
        { upsert: true }
      )
    )
  );

  await MatchSession.updateOne(
    { _id: locked._id },
    {
      $set: {
        status: "matched",
        groupId: group._id,
        configOwnerId: configOwner.userId,
        matchedAt: new Date(),
        expiresAt: new Date(),
      },
    }
  );

  return MatchSession.findById(locked._id).populate("groupId");
}

export const startMatchmaking = asyncHandler(async (req, res) => {
  const { category, subCategory } = req.body || {};
  if (typeof category !== "string" || !category.trim()) {
    throw new ApiError(400, "Category is required");
  }
  if (typeof subCategory !== "string" || !subCategory.trim()) {
    throw new ApiError(400, "Sub-category is required");
  }
  const normalizedCategory = category.trim().toLowerCase();
  if (!Object.keys(CATEGORY_LABELS).includes(normalizedCategory)) {
    throw new ApiError(400, "Unknown category");
  }
  const normalizedSubCategory = subCategory.trim().toLowerCase();
  const userId = req.user?._id;
  if (!userId) throw new ApiError(401, "Unauthorized");

  await expireOldSessions();

  const user = await User.findById(userId).select("name location");
  const coords = user?.location?.coordinates;
  if (!user || !Array.isArray(coords) || coords.length !== 2) {
    throw new ApiError(400, "Your current location is required for matchmaking");
  }

  const now = new Date();
  const userPoint = {
    type: "Point",
    coordinates: [Number(coords[0]), Number(coords[1])],
  };

  const existing = await MatchSession.findOne({
    status: "waiting",
    category: normalizedCategory,
    subCategory: normalizedSubCategory,
    "users.userId": user._id,
  });
  if (existing) {
    const updated = await MatchSession.findById(existing._id).populate("groupId");
    const finalized = await finalizeMatchSession(updated);
    return res.status(200).json(new ApiResponse(200, "Match session retrieved", buildSessionPayload(finalized)));
  }

  const updatedSession = await MatchSession.findOneAndUpdate(
    {
      status: "waiting",
      category: normalizedCategory,
      subCategory: normalizedSubCategory,
      expiresAt: { $gt: now },
      "users.userId": { $ne: user._id },
    },
    {
      $push: {
        users: {
          userId: user._id,
          name: user.name,
          location: userPoint,
          joinedAt: now,
        },
      },
    },
    { new: true }
  );

  const finalSession = updatedSession
    ? updatedSession
    : await MatchSession.create({
        category: normalizedCategory,
        subCategory: normalizedSubCategory,
        expiresAt: new Date(now.getTime() + MATCH_WAIT_MS),
        users: [
          {
            userId: user._id,
            name: user.name,
            location: userPoint,
            joinedAt: now,
          },
        ],
      });

  const finalized = await finalizeMatchSession(finalSession);
  return res
    .status(200)
    .json(new ApiResponse(200, "Match session active", buildSessionPayload(finalized)));
});

export const getMatchStatus = asyncHandler(async (req, res) => {
  const { sessionId } = req.params || {};
  if (!sessionId) throw new ApiError(400, "sessionId is required");
  await expireOldSessions();
  const session = await MatchSession.findById(sessionId).populate("groupId");
  if (!session) throw new ApiError(404, "Match session not found");
  const userId = req.user?._id;
  const isParticipant = session.users?.some((user) => String(user.userId) === String(userId));
  if (!isParticipant) {
    throw new ApiError(403, "You are not part of this match session");
  }
  const finalized = await finalizeMatchSession(session);
  return res.status(200).json(new ApiResponse(200, "Match status", buildSessionPayload(finalized)));
});
