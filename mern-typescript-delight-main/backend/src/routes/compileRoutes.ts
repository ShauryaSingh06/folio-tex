
import express from 'express';
import { compileLatex } from '../controllers/compileController';
import { authenticateToken } from '../middleware/authMiddleware';

const router = express.Router();

router.post('/', authenticateToken, compileLatex);

export default router;
