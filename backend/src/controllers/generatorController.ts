import { Response } from 'express';
import { Project } from '../models/Project';
import { LearningOutcome } from '../models/LearningOutcome';
import { AppError, asyncHandler } from '../utils/errorHandler';
import { generateProjects, generateOutcomes, generateIndustryAlignment } from '../services/aiService';
import { AuthRequest } from '../types';

export const generateProjectsCtrl = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { curriculumId, context } = req.body;
  if (!context) throw new AppError('Context is required', 400);

  const projectData = await generateProjects(context);
  const project = await Project.create({
    curriculumId: curriculumId || null,
    userId: req.user?._id,
    projectData,
  });

  res.status(201).json({ success: true, project });
});

export const generateOutcomesCtrl = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { curriculumId, context } = req.body;
  if (!context) throw new AppError('Context is required', 400);

  const outcomes = await generateOutcomes(context);
  const outcome = await LearningOutcome.create({
    curriculumId: curriculumId || null,
    userId: req.user?._id,
    outcomes,
  });

  res.status(201).json({ success: true, outcome });
});

export const generateIndustryCtrl = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { context } = req.body;
  if (!context) throw new AppError('Context is required', 400);
  const data = await generateIndustryAlignment(context);
  res.json({ success: true, data });
});
