import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { 
    joinGroup, 
    leaveGroup, 
    getMyGroups 
} from "../controllers/groupMember.controllers.js";

const router = Router();

// Join a group (body: { groupId })
router.post("/join-group", verifyJWT, joinGroup);

// Leave a group (params: groupId)
router.delete("/:groupId/leave-group", verifyJWT, leaveGroup);

// Get my groups (auth required)
router.get("/get-all-my-groups", verifyJWT, getMyGroups);

export default router;