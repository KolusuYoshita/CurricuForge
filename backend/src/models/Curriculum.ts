import mongoose, { Document, Schema } from 'mongoose';

export interface ICurriculum extends Document {
  userId: mongoose.Types.ObjectId;
  courseName: string;
  domain: string;
  duration: string;
  skillLevel: string;
  targetAudience: string;
  industryFocus: string;
  weeklyHours: number;
  numberOfSemesters: number;
  curriculumData: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const curriculumSchema = new Schema<ICurriculum>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    courseName: { type: String, required: true, trim: true },
    domain: { type: String, required: true, trim: true },
    duration: { type: String, required: true },
    skillLevel: { type: String, required: true, enum: ['beginner', 'intermediate', 'advanced', 'expert'] },
    targetAudience: { type: String, required: true },
    industryFocus: { type: String, required: true },
    weeklyHours: { type: Number, required: true, min: 1, max: 40 },
    numberOfSemesters: { type: Number, required: true, min: 1, max: 12 },
    curriculumData: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

curriculumSchema.index({ userId: 1, createdAt: -1 });

export const Curriculum = mongoose.model<ICurriculum>('Curriculum', curriculumSchema);
