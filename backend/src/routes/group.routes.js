import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    createGroup, 
    getNearbyGroups,
    updateGroupLocation,
    deleteGroup
 } from "../controllers/group.controllers.js";
import {
    getMatchStatus,
    startMatchmaking
} from "../controllers/match.controllers.js";

const router = Router();

// Create a new group (requires auth)
router.post("/create-new-group", verifyJWT, createGroup);

// Get nearby groups by user location (DB) and radius (km)
router.get("/get-nearby-groups", verifyJWT, getNearbyGroups);

// Update group location (creator or superAdmin)
router.patch("/:groupId/update-location", verifyJWT, updateGroupLocation);

// Delete group (creator or superAdmin)
router.delete("/:groupId/delete-group", verifyJWT, deleteGroup);

// Matchmaking helpers
router.post("/match", verifyJWT, startMatchmaking);
router.get("/match/:sessionId", verifyJWT, getMatchStatus);

export default router;