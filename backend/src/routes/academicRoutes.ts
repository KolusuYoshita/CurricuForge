import { Router } from 'express';
import { generate, generateCourse, getAll, getOne, remove } from '../controllers/academicController';
import { protect } from '../middleware/auth';

const router = Router();
router.use(protect);
router.post('/generate', generate);
router.post('/course/generate', generateCourse);
router.get('/', getAll);
router.get('/:id', getOne);
router.delete('/:id', remove);

export default router;
