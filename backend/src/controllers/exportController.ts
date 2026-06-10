import { Response } from 'express';
import { asyncHandler, AppError } from '../utils/errorHandler';
import { Curriculum } from '../models/Curriculum';
import { Export } from '../models/Export';
import { generatePDF, generateDOCX } from '../services/exportService';
import { AuthRequest } from '../types';

export const exportPDF = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { curriculumId } = req.body;
  const curriculum = await Curriculum.findOne({ _id: curriculumId, userId: req.user?._id });
  if (!curriculum) throw new AppError('Curriculum not found', 404);

  await Export.create({
    curriculumId,
    userId: req.user?._id,
    exportType: 'pdf',
    fileName: `${curriculum.courseName}_curriculum.pdf`,
  });

  generatePDF(curriculum, res);
});

export const exportDOCX = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { curriculumId } = req.body;
  const curriculum = await Curriculum.findOne({ _id: curriculumId, userId: req.user?._id });
  if (!curriculum) throw new AppError('Curriculum not found', 404);

  const buffer = await generateDOCX(curriculum);

  await Export.create({
    curriculumId,
    userId: req.user?._id,
    exportType: 'docx',
    fileName: `${curriculum.courseName}_curriculum.docx`,
  });

  const filename = `${curriculum.courseName.replace(/\s+/g, '_')}_curriculum.docx`;
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(buffer);
});

export const getExports = asyncHandler(async (req: AuthRequest, res: Response) => {
  const exports = await Export.find({ userId: req.user?._id })
    .populate('curriculumId', 'courseName domain')
    .sort({ createdAt: -1 });
  res.json({ success: true, exports });
});
