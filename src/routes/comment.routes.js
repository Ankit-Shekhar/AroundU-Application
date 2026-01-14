import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { addComment, getPostComments } from "../controllers/comment.controllers.js";

const router = Router();

// Add a comment (requires auth)
router.post("/add-comment", verifyJWT, addComment);

// Get comments for a post
router.get("/:postId/get-post-comments", getPostComments);

export default router;