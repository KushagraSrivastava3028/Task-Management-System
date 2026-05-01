import express from 'express';
import {
  createTask,
  getTasks,
  updateTaskStatus,
  deleteTask,
} from '../controllers/taskController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(protect, admin, createTask).get(protect, getTasks);
router.route('/:id/status').patch(protect, updateTaskStatus).put(protect, updateTaskStatus); // Support both PUT and PATCH
router.route('/:id').delete(protect, admin, deleteTask).patch(protect, updateTaskStatus);

export default router;
