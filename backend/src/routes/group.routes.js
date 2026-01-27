import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { 
    createGroup, 
    getNearbyGroups    
 } from "../controllers/group.controllers.js";

const router = Router();

// Create a new group (requires auth)
router.post("/create-new-group", verifyJWT, createGroup);

// Get nearby groups by user location (DB) and radius (km)
router.get("/get-nearby-groups", verifyJWT, getNearbyGroups);

export default router;