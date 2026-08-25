
import express from 'express';
import { getProjectFiles, createFile, updateFile, deleteFile } from '../controllers/fileController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = express.Router();

router.use(authenticateToken);

router.get('/:projectId', getProjectFiles);
router.post('/', createFile);
router.put('/:id', updateFile);
router.delete('/:id', deleteFile);

export default router;
