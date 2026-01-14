import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { getGroupMessages, createMessage } from "../controllers/message.controllers.js";

const router = Router();

// Get messages for a group (requires auth)
router.get("/:groupId/get-group-messages", verifyJWT, getGroupMessages);

// Create a new message in a group (REST writes; sockets broadcast)
router.post("/:groupId/create-group-message", verifyJWT, createMessage);

export default router;
