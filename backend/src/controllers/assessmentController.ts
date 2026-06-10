import { Response } from 'express';
import { Assessment } from '../models/Assessment';
import { AppError, asyncHandler } from '../utils/errorHandler';
import { generateAssessments } from '../services/aiService';
import { AuthRequest } from '../types';

export const generate = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { curriculumId, context, options } = req.body;
  if (!context) throw new AppError('Context is required', 400);

  const defaultOptions = {
    includeMCQ: true, mcqCount: 10, difficulty: 'medium',
    includeAssignments: true, assignmentCount: 3,
    includeLabs: true, labCount: 2,
    includeMidterm: true, midtermDuration: '2 hours',
    includeFinal: true, finalDuration: '3 hours',
  };

  const assessmentData = await generateAssessments(context, { ...defaultOptions, ...options });
  const assessment = await Assessment.create({
    curriculumId: curriculumId || null,
    userId: req.user?._id,
    assessmentData,
  });

  res.status(201).json({ success: true, assessment });
});

export const getAll = asyncHandler(async (req: AuthRequest, res: Response) => {
  const assessments = await Assessment.find({ userId: req.user?._id }).sort({ createdAt: -1 });
  res.json({ success: true, assessments });
});
