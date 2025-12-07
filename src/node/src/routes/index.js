import express from "express";
import { checkHealth } from "../controllers/healthController.js";
import { getAllUser } from "../controllers/userController.js";
import adminRoutes from "./admin.js";

const router = express.Router();

// User routes
router.get("/users", (req, res) => userController.getAllUser(req, res));

// Admin routes - mounts all /admin/* routes
router.use("/admin", adminRoutes);

// Health Check Route
router.get("/health", checkHealth);

router.get("/users", getAllUser);

export default router;
