import express from 'express';
import {
  createProject,
  getProjects,
  getProjectById,
  addMemberToProject,
  deleteProject,
} from '../controllers/projectController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').post(protect, admin, createProject).get(protect, getProjects);
router.route('/:id').get(protect, getProjectById).delete(protect, admin, deleteProject);
router.route('/:id/members').post(protect, admin, addMemberToProject);

export default router;
