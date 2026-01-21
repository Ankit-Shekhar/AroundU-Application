import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import { createPost, getGroupPosts } from "../controllers/post.controllers.js";

const router = Router();

// Create a post with media (requires auth)
router.post("/create-post", verifyJWT, upload.single("media"), createPost);

// Get posts for a group (feed with likes count)
router.get("/:groupId/get-group-posts", getGroupPosts);

export default router;