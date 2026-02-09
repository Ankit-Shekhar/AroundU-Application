import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { 
    createGroup, 
    getNearbyGroups,
    getGroupMeetingPoints,
    updateGroupLocation
 } from "../controllers/group.controllers.js";

const router = Router();

// Create a new group (requires auth)
router.post("/create-new-group", verifyJWT, createGroup);

// Get nearby groups by user location (DB) and radius (km)
router.get("/get-nearby-groups", verifyJWT, getNearbyGroups);

// Get meeting points for a group (auth required)
router.get("/:groupId/meeting-points", verifyJWT, getGroupMeetingPoints);

// Update group location (creator or superAdmin)
router.patch("/:groupId/update-location", verifyJWT, updateGroupLocation);

export default router;