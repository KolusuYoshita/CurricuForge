import { Response } from 'express';
import { AcademicCurriculum } from '../models/AcademicCurriculum';
import { AppError, asyncHandler } from '../utils/errorHandler';
import { generateAcademicCurriculum, generateCourseDetail, AcademicInput } from '../services/academicAiService';
import { AuthRequest } from '../types';
import { z } from 'zod';

const inputSchema = z.object({
  programType: z.string().min(1),
  degree: z.string().min(1),
  branch: z.string().min(1),
  regulation: z.string().min(1),
  academicYear: z.string().min(1),
  currentYear: z.string().min(1),
  semester: z.number().min(1).max(12),
  totalCredits: z.number().min(0).default(0),
  theoryCredits: z.number().min(0).default(0),
  labCredits: z.number().min(0).default(0),
  projectCredits: z.number().min(0).default(0),
  internshipCredits: z.number().min(0).default(0),
  curriculumPattern: z.string().min(1),
  industryAlignment: z.array(z.string()).default([]),
  accreditation: z.array(z.string()).default([]),
  bloomsLevels: z.array(z.string()).default([]),
  graduateAttributes: z.array(z.string()).default([]),
  generateOptions: z.record(z.boolean()).default({}),
});

export const generate = asyncHandler(async (req: AuthRequest, res: Response) => {
  const validated = inputSchema.parse(req.body) as AcademicInput;
  const curriculumData = await generateAcademicCurriculum(validated);

  const curriculum = await AcademicCurriculum.create({
    userId: req.user?._id,
    ...validated,
    curriculumData,
  });

  res.status(201).json({ success: true, curriculum });
});

export const generateCourse = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { curriculumId, subject, units, options } = req.body;
  if (!curriculumId || !subject || !units) throw new AppError('Missing required fields', 400);

  const curriculum = await AcademicCurriculum.findOne({ _id: curriculumId, userId: req.user?._id });
  if (!curriculum) throw new AppError('Curriculum not found', 404);

  const input = curriculum.toObject() as AcademicInput;
  const courseData = await generateCourseDetail(input, subject, units, options || {});

  // Save course detail into curriculumData
  const cd = (curriculum.curriculumData || {}) as Record<string, unknown>;
  const courses = (cd.courseDetails as Record<string, unknown>[] || []);
  const existingIdx = courses.findIndex((c: any) => c?.courseDetails?.code === subject.code);
  if (existingIdx >= 0) courses[existingIdx] = courseData;
  else courses.push(courseData);
  cd.courseDetails = courses;

  await AcademicCurriculum.findByIdAndUpdate(curriculumId, { curriculumData: cd });

  res.json({ success: true, courseData });
});

export const getAll = asyncHandler(async (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const curricula = await AcademicCurriculum.find({ userId: req.user?._id })
    .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).select('-curriculumData');
  const total = await AcademicCurriculum.countDocuments({ userId: req.user?._id });
  res.json({ success: true, curricula, total, page, pages: Math.ceil(total / limit) });
});

export const getOne = asyncHandler(async (req: AuthRequest, res: Response) => {
  const curriculum = await AcademicCurriculum.findOne({ _id: req.params.id, userId: req.user?._id });
  if (!curriculum) throw new AppError('Curriculum not found', 404);
  res.json({ success: true, curriculum });
});

export const remove = asyncHandler(async (req: AuthRequest, res: Response) => {
  const curriculum = await AcademicCurriculum.findOneAndDelete({ _id: req.params.id, userId: req.user?._id });
  if (!curriculum) throw new AppError('Curriculum not found', 404);
  res.json({ success: true, message: 'Deleted' });
});
