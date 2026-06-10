import mongoose, { Document, Schema } from 'mongoose';

export interface IAcademicCurriculum extends Document {
  userId: mongoose.Types.ObjectId;
  programType: string;
  degree: string;
  branch: string;
  regulation: string;
  academicYear: string;
  currentYear: string;
  semester: number;
  totalCredits: number;
  theoryCredits: number;
  labCredits: number;
  projectCredits: number;
  internshipCredits: number;
  curriculumPattern: string;
  industryAlignment: string[];
  accreditation: string[];
  bloomsLevels: string[];
  graduateAttributes: string[];
  generateOptions: Record<string, boolean>;
  curriculumData: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<IAcademicCurriculum>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    programType: { type: String, required: true },
    degree: { type: String, required: true },
    branch: { type: String, required: true },
    regulation: { type: String, required: true },
    academicYear: { type: String, required: true },
    currentYear: { type: String, required: true },
    semester: { type: Number, required: true },
    totalCredits: { type: Number, default: 0 },
    theoryCredits: { type: Number, default: 0 },
    labCredits: { type: Number, default: 0 },
    projectCredits: { type: Number, default: 0 },
    internshipCredits: { type: Number, default: 0 },
    curriculumPattern: { type: String, required: true },
    industryAlignment: [String],
    accreditation: [String],
    bloomsLevels: [String],
    graduateAttributes: [String],
    generateOptions: { type: Schema.Types.Mixed, default: {} },
    curriculumData: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

schema.index({ userId: 1, createdAt: -1 });
export const AcademicCurriculum = mongoose.model<IAcademicCurriculum>('AcademicCurriculum', schema);
