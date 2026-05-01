import express from 'express';
import {
  registerUser,
  authUser,
  logoutUser,
  refreshTokenHandler,
  getUsers,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(registerUser).get(protect, getUsers);
router.post('/auth', authUser);
router.post('/logout', protect, logoutUser);
router.post('/refresh', refreshTokenHandler);

export default router;
