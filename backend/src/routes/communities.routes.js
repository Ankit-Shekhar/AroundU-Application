import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
  getSportsCommunity,
  getFitnessCommunity,
  getSocialCommunity,
  getMyCommunities,
  joinCommunityByCategory,
  leaveCommunityByCategory,
} from "../controllers/communities.controllers.js";

const router = Router();

router.get("/sports", getSportsCommunity);
router.get("/fitness", getFitnessCommunity);
router.get("/social", getSocialCommunity);

router.get("/my-communities", verifyJWT, getMyCommunities);

router.post("/:category/join", verifyJWT, joinCommunityByCategory);
router.delete("/:category/leave", verifyJWT, leaveCommunityByCategory);

export default router;
