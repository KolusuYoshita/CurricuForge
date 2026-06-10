import mongoose, { Document, Schema } from 'mongoose';

export interface ILearningOutcome extends Document {
  curriculumId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  outcomes: Record<string, unknown>;
  createdAt: Date;
}

const learningOutcomeSchema = new Schema<ILearningOutcome>(
  {
    curriculumId: { type: Schema.Types.ObjectId, ref: 'Curriculum', required: false, default: null },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    outcomes: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

learningOutcomeSchema.index({ curriculumId: 1 });

export const LearningOutcome = mongoose.model<ILearningOutcome>('LearningOutcome', learningOutcomeSchema);
