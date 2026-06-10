import { Router } from 'express';
import { getDashboard, getUsers, updateUserRole, deleteUser, getAnalytics } from '../controllers/adminController';
import { protect } from '../middleware/auth';
import { authorize } from '../middleware/auth';

const router = Router();
router.use(protect, authorize('admin'));
router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);
router.get('/analytics', getAnalytics);

export default router;
