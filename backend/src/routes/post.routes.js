import { Router } from "express";
import { optionalJWT, verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";
import {
	createPost,
	getGroupPosts,
	getCommunityPosts,
	deletePostForMe,
	deletePostForEveryone,
} from "../controllers/post.controllers.js";

const router = Router();

// Create a post with media (requires auth)
router.post("/create-post", verifyJWT, upload.single("media"), createPost);

// Create a community post with media (requires auth)
router.post("/create-community-post", verifyJWT, upload.single("media"), createPost);

// Get posts for a group (feed with likes count)
router.get("/:groupId/get-group-posts", optionalJWT, getGroupPosts);

// Get posts for a community
router.get("/:communityId/get-community-posts", optionalJWT, getCommunityPosts);

// Delete posts for me / everyone (sender-only)
router.delete("/:postId/delete-for-me", verifyJWT, deletePostForMe);
router.delete("/:postId/delete-for-everyone", verifyJWT, deletePostForEveryone);

export default router;