import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { getGroupMessages } from "../controllers/message.controllers.js";

const router = Router();

// Get messages for a group (requires auth)
router.get("/:groupId/get-group-messages", verifyJWT, getGroupMessages);

export default router;
