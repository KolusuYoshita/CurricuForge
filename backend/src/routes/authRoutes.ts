import { Router } from 'express';
import {
  register, login, logout, refreshToken, forgotPassword, resetPassword,
  getMe, updateProfile, changePassword, googleAuth,
} from '../controllers/authController';
import { protect } from '../middleware/auth';
import { logActivity } from '../middleware/activityLog';
import { asyncHandler } from '../utils/errorHandler';
import { Curriculum } from '../models/Curriculum';
import { Assessment } from '../models/Assessment';
import { Project } from '../models/Project';
import { Export } from '../models/Export';
import { AuthRequest } from '../types';
import { Response } from 'express';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleAuth);
router.post('/refresh-token', refreshToken);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/logout', protect, logActivity('logout'), logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

router.get('/stats', protect, asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user?._id;
  const [totalCurricula, totalAssessments, totalProjects, totalExports, recentCurricula, domainStats, skillLevelStats] = await Promise.all([
    Curriculum.countDocuments({ userId }),
    Assessment.countDocuments({ userId }),
    Project.countDocuments({ userId }),
    Export.countDocuments({ userId }),
    Curriculum.find({ userId }).sort({ createdAt: -1 }).limit(5).select('-curriculumData'),
    Curriculum.aggregate([{ $match: { userId } }, { $group: { _id: '$domain', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Curriculum.aggregate([{ $match: { userId } }, { $group: { _id: '$skillLevel', count: { $sum: 1 } } }]),
  ]);
  res.json({ success: true, totalCurricula, totalAssessments, totalProjects, totalExports, recentCurricula, domainStats, skillLevelStats });
}));

export default router;
