import mongoose, { Document, Schema } from 'mongoose';

export interface IExport extends Document {
  curriculumId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  exportType: 'pdf' | 'docx';
  fileName: string;
  createdAt: Date;
}

const exportSchema = new Schema<IExport>(
  {
    curriculumId: { type: Schema.Types.ObjectId, ref: 'Curriculum', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    exportType: { type: String, enum: ['pdf', 'docx'], required: true },
    fileName: { type: String, required: true },
  },
  { timestamps: true }
);

exportSchema.index({ userId: 1 });

export const Export = mongoose.model<IExport>('Export', exportSchema);
