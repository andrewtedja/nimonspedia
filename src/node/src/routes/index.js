import express from "express";
import { checkHealth } from "../controllers/healthController.js";
import { getAllUser } from "../controllers/userController.js";
import adminRoutes from "./admin.js";
import featureRoutes from "./features.js";

const router = express.Router();

// User routes
router.get("/users", getAllUser);

// Admin routes - mounts all /admin/* routes
router.use("/admin", adminRoutes);

// Feature flags routes
router.use("/features", featureRoutes);

// Health Check Route
router.get("/health", checkHealth);

export default router;
