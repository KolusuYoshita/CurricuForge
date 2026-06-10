import { Router } from 'express';
import { exportPDF, exportDOCX, getExports } from '../controllers/exportController';
import { protect } from '../middleware/auth';
import { logActivity } from '../middleware/activityLog';

const router = Router();
router.use(protect);
router.post('/pdf', logActivity('export_pdf'), exportPDF);
router.post('/docx', logActivity('export_docx'), exportDOCX);
router.get('/', getExports);

export default router;
