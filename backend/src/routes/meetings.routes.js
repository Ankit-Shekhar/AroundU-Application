import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { createMeeting, getGroupMeetings } from "../controllers/meetings.controllers.js";

const router = Router();

// Create a meeting (requires auth and membership)
router.post("/create-meeting", verifyJWT, createMeeting);

// Get meetings for a group (public)
router.get("/:groupId/get-group-meetings", verifyJWT, getGroupMeetings);

export default router;