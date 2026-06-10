import { Router } from 'express';
import { generate, getAll, getOne, update, remove, duplicate } from '../controllers/curriculumController';
import { protect } from '../middleware/auth';
import { logActivity } from '../middleware/activityLog';

const router = Router();

router.use(protect);
router.post('/generate', logActivity('curriculum_generated'), generate);
router.get('/', getAll);
router.get('/:id', getOne);
router.put('/:id', logActivity('curriculum_updated'), update);
router.delete('/:id', logActivity('curriculum_deleted'), remove);
router.post('/:id/duplicate', logActivity('curriculum_duplicated'), duplicate);

export default router;
