import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { toggleLike, getLikeCount } from "../controllers/like.controllers.js";

const router = Router();

// Toggle like for a post (requires auth)
router.post("/toggle-like", verifyJWT, toggleLike);

// Get like count for a post
router.get("/:postId/like-count", getLikeCount);

export default router;