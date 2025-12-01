import express from 'express';
import { checkHealth } from '../controllers/healthController.js';
import { getAllUser } from '../controllers/userController.js';

const router = express.Router();

// Health Check Route
router.get('/health', checkHealth);

router.get('/users', getAllUser);

export default router;