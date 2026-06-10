import { Request } from 'express';
import { IUser } from '../models/User';

export interface AuthRequest extends Request {
  user?: IUser;
}

export interface JwtPayload {
  id: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface AssessmentOptions {
  includeMCQ: boolean;
  mcqCount: number;
  difficulty: string;
  includeAssignments: boolean;
  assignmentCount: number;
  includeLabs: boolean;
  labCount: number;
  includeMidterm: boolean;
  midtermDuration: string;
  includeFinal: boolean;
  finalDuration: string;
}

export interface CurriculumInput {
  courseName: string;
  domain: string;
  duration: string;
  skillLevel: string;
  targetAudience: string;
  industryFocus: string;
  weeklyHours: number;
  numberOfSemesters: number;
}

export interface GeneratedCurriculum {
  courseOverview: CourseOverview;
  semesters: Semester[];
  learningOutcomes: LearningOutcomes;
  assessmentStrategy: AssessmentStrategy;
  projects: Projects;
  industryMapping: IndustryMapping;
  careerPaths: CareerPath[];
}

export interface CourseOverview {
  title: string;
  description: string;
  objectives: string[];
  prerequisites: string[];
  totalCredits: number;
  totalHours: number;
}

export interface Semester {
  semester: number;
  title: string;
  weeks: Week[];
  coreTopics: string[];
  assessments: string[];
}

export interface Week {
  week: number;
  topic: string;
  subtopics: string[];
  activities: string[];
  resources: string[];
}

export interface LearningOutcomes {
  remember: string[];
  understand: string[];
  apply: string[];
  analyze: string[];
  evaluate: string[];
  create: string[];
}

export interface AssessmentStrategy {
  formative: Assessment[];
  summative: Assessment[];
  rubrics: Rubric[];
  gradingBreakdown: Record<string, number>;
}

export interface Assessment {
  type: string;
  title: string;
  description: string;
  weight: number;
  duration?: string;
}

export interface Rubric {
  criteria: string;
  excellent: string;
  good: string;
  satisfactory: string;
  needsImprovement: string;
}

export interface Projects {
  mini: ProjectItem[];
  major: ProjectItem[];
  capstone: ProjectItem[];
}

export interface ProjectItem {
  title: string;
  description: string;
  objectives: string[];
  tools: string[];
  deliverables: string[];
  duration: string;
  difficulty: string;
  expectedOutcomes: string[];
}

export interface IndustryMapping {
  roles: CareerRole[];
  skillsGapAnalysis: SkillGap[];
  industryTrends: string[];
  salaryInsights: SalaryInsight[];
}

export interface CareerRole {
  title: string;
  relevanceScore: number;
  requiredSkills: string[];
  coveredSkills: string[];
}

export interface SkillGap {
  skill: string;
  currentLevel: string;
  requiredLevel: string;
  recommendation: string;
}

export interface SalaryInsight {
  role: string;
  entryLevel: string;
  midLevel: string;
  seniorLevel: string;
  currency: string;
}

export interface CareerPath {
  role: string;
  description: string;
  progression: string[];
  timeframe: string;
}
