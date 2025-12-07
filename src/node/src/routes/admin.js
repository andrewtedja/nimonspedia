import express from "express";
import * as adminController from "../controllers/adminController.js";
import { authAdmin } from "../middlewares/authAdmin.js";

const router = express.Router();

//Public
router.post("/login", adminController.login);

//Protected
// (path, middleware..., handler)
router.get("/me", authAdmin, adminController.getMe);
router.get("/users", authAdmin, adminController.getAllUsers);
router.post("/logout", authAdmin);

export default router;
