import { Response, NextFunction } from 'express';
import { Curriculum } from '../models/Curriculum';
import { AppError, asyncHandler } from '../utils/errorHandler';
import { generateCurriculum, CurriculumSections } from '../services/aiService';
import { AuthRequest } from '../types';
import { z } from 'zod';

const curriculumSchema = z.object({
  courseName: z.string().min(2).max(200).trim(),
  domain: z.string().min(2).max(100).trim(),
  duration: z.string().min(1).max(50).trim(),
  skillLevel: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
  targetAudience: z.string().min(2).max(200).trim(),
  industryFocus: z.string().min(2).max(100).trim(),
  weeklyHours: z.number().min(1).max(40),
  numberOfSemesters: z.number().min(1).max(12),
});

const sectionsSchema = z.object({
  learningOutcomes: z.boolean().optional(),
  assessmentStrategy: z.boolean().optional(),
  projects: z.boolean().optional(),
  industryAlignment: z.boolean().optional(),
  careerPaths: z.boolean().optional(),
}).optional();

export const generate = asyncHandler(async (req: AuthRequest, res: Response) => {
  const validated = curriculumSchema.parse(req.body);
  const rawSections = req.body.sections && typeof req.body.sections === 'object' ? req.body.sections : {};
  const sections: CurriculumSections = sectionsSchema.parse(rawSections) ?? {};
  const curriculumData = await generateCurriculum(validated, sections);

  const curriculum = await Curriculum.create({
    userId: req.user?._id,
    ...validated,
    curriculumData,
  });

  res.status(201).json({ success: true, curriculum });
});

export const getAll = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const search = req.query.search as string;
  const domain = req.query.domain as string;
  const sortBy = (req.query.sortBy as string) || 'createdAt';
  const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

  const query: Record<string, unknown> = { userId: req.user?._id };
  if (search) query.courseName = { $regex: search, $options: 'i' };
  if (domain) query.domain = { $regex: domain, $options: 'i' };

  const [curricula, total] = await Promise.all([
    Curriculum.find(query)
      .sort({ [sortBy]: sortOrder })
      .skip((page - 1) * limit)
      .limit(limit)
      .select('-curriculumData'),
    Curriculum.countDocuments(query),
  ]);

  res.json({ success: true, curricula, total, page, pages: Math.ceil(total / limit) });
});

export const getOne = asyncHandler(async (req: AuthRequest, res: Response) => {
  const curriculum = await Curriculum.findOne({ _id: req.params.id, userId: req.user?._id });
  if (!curriculum) throw new AppError('Curriculum not found', 404);
  res.json({ success: true, curriculum });
});

export const update = asyncHandler(async (req: AuthRequest, res: Response) => {
  const curriculum = await Curriculum.findOneAndUpdate(
    { _id: req.params.id, userId: req.user?._id },
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!curriculum) throw new AppError('Curriculum not found', 404);
  res.json({ success: true, curriculum });
});

export const remove = asyncHandler(async (req: AuthRequest, res: Response) => {
  const curriculum = await Curriculum.findOneAndDelete({ _id: req.params.id, userId: req.user?._id });
  if (!curriculum) throw new AppError('Curriculum not found', 404);
  res.json({ success: true, message: 'Curriculum deleted' });
});

export const duplicate = asyncHandler(async (req: AuthRequest, res: Response) => {
  const original = await Curriculum.findOne({ _id: req.params.id, userId: req.user?._id });
  if (!original) throw new AppError('Curriculum not found', 404);

  const duplicated = await Curriculum.create({
    userId: req.user?._id,
    courseName: `${original.courseName} (Copy)`,
    domain: original.domain,
    duration: original.duration,
    skillLevel: original.skillLevel,
    targetAudience: original.targetAudience,
    industryFocus: original.industryFocus,
    weeklyHours: original.weeklyHours,
    numberOfSemesters: original.numberOfSemesters,
    curriculumData: original.curriculumData,
  });

  res.status(201).json({ success: true, curriculum: duplicated });
});
