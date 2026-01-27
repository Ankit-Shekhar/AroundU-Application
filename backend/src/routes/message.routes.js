import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { getGroupMessages, createMessage, getCommunityMessages, createCommunityMessage } from "../controllers/message.controllers.js";

const router = Router();

// Get messages for a group (requires auth)
router.get("/:groupId/get-group-messages", verifyJWT, getGroupMessages);

// Get messages for a community (requires auth)
router.get("/:communityId/get-community-messages", verifyJWT, getCommunityMessages);

// Create a new message in a group (REST writes; sockets broadcast)
router.post("/:groupId/create-group-message", verifyJWT, upload.single("media"), createMessage);

// Create a new message in a community
router.post(
	"/:communityId/create-community-message",
	verifyJWT,
	upload.single("media"),
	createCommunityMessage
);

export default router;
