import { Router } from 'express';
import { generateProjectsCtrl, generateOutcomesCtrl, generateIndustryCtrl } from '../controllers/generatorController';
import { protect } from '../middleware/auth';

const router = Router();
router.use(protect);
router.post('/projects/generate', generateProjectsCtrl);
router.post('/outcomes/generate', generateOutcomesCtrl);
router.post('/industry/generate', generateIndustryCtrl);

export default router;
