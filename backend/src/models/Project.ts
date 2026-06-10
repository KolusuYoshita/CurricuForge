import mongoose, { Document, Schema } from 'mongoose';

export interface IProject extends Document {
  curriculumId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  projectData: Record<string, unknown>;
  createdAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    curriculumId: { type: Schema.Types.ObjectId, ref: 'Curriculum', required: false, default: null },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    projectData: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

projectSchema.index({ userId: 1 });

export const Project = mongoose.model<IProject>('Project', projectSchema);
