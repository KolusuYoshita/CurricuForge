import mongoose, { Document, Schema } from 'mongoose';

export interface IAssessment extends Document {
  curriculumId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  assessmentData: Record<string, unknown>;
  createdAt: Date;
}

const assessmentSchema = new Schema<IAssessment>(
  {
    curriculumId: { type: Schema.Types.ObjectId, ref: 'Curriculum', required: false, default: null },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assessmentData: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

assessmentSchema.index({ userId: 1 });

export const Assessment = mongoose.model<IAssessment>('Assessment', assessmentSchema);
