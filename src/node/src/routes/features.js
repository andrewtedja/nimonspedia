import express from "express";
import * as featureController from "../controllers/featureController.js";

const router = express.Router();

router.get("/check/:userId/:featureName", featureController.checkUserFeature);

export default router;
