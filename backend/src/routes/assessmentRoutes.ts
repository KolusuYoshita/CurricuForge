import { Router } from 'express';
import { generate, getAll } from '../controllers/assessmentController';
import { protect } from '../middleware/auth';

const router = Router();
router.use(protect);
router.post('/generate', generate);
router.get('/', getAll);

export default router;
