
import express from 'express';
import { getProjects, getProject, createProject, deleteProject } from '../controllers/projectController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = express.Router();

router.use(authenticateToken);

router.get('/', getProjects);
router.get('/:id', getProject);
router.post('/', createProject);
router.delete('/:id', deleteProject);

export default router;
