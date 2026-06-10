import { Response } from 'express';
import { asyncHandler } from '../utils/errorHandler';
import { User } from '../models/User';
import { Curriculum } from '../models/Curriculum';
import { Assessment } from '../models/Assessment';
import { Export } from '../models/Export';
import { ActivityLog } from '../models/ActivityLog';
import { Project } from '../models/Project';
import { AuthRequest } from '../types';

export const getDashboard = asyncHandler(async (req: AuthRequest, res: Response) => {
  const [
    totalUsers,
    totalCurricula,
    totalAssessments,
    totalExports,
    totalProjects,
    recentUsers,
    recentActivities,
    domainStats,
    userGrowth,
  ] = await Promise.all([
    User.countDocuments(),
    Curriculum.countDocuments(),
    Assessment.countDocuments(),
    Export.countDocuments(),
    Project.countDocuments(),
    User.find().sort({ createdAt: -1 }).limit(5).select('fullName email role createdAt'),
    ActivityLog.find().sort({ timestamp: -1 }).limit(20).populate('userId', 'fullName email'),
    Curriculum.aggregate([
      { $group: { _id: '$domain', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    User.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
  ]);

  res.json({
    success: true,
    stats: { totalUsers, totalCurricula, totalAssessments, totalExports, totalProjects },
    recentUsers,
    recentActivities,
    domainStats,
    userGrowth,
  });
});

export const getUsers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  const [users, total] = await Promise.all([
    User.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(),
  ]);

  res.json({ success: true, users, total, page, pages: Math.ceil(total / limit) });
});

export const updateUserRole = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { role } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  res.json({ success: true, user });
});

export const deleteUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'User deleted' });
});

export const getAnalytics = asyncHandler(async (req: AuthRequest, res: Response) => {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [topCourses, skillLevelStats, recentExports, activityStats] = await Promise.all([
    Curriculum.aggregate([
      { $group: { _id: '$courseName', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
    Curriculum.aggregate([
      { $group: { _id: '$skillLevel', count: { $sum: 1 } } },
    ]),
    Export.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { _id: '$exportType', count: { $sum: 1 } } },
    ]),
    ActivityLog.aggregate([
      { $match: { timestamp: { $gte: thirtyDaysAgo } } },
      { $group: { _id: '$action', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  res.json({ success: true, topCourses, skillLevelStats, recentExports, activityStats });
});
