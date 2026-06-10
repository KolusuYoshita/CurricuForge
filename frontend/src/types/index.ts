export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'admin' | 'educator';
  avatar?: string;
  provider?: 'local' | 'google';
  isEmailVerified?: boolean;
  lastLogin?: string;
  createdAt?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}

export interface CurriculumInput {
  courseName: string;
  domain: string;
  duration: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  targetAudience: string;
  industryFocus: string;
  weeklyHours: number;
  numberOfSemesters: number;
}

export interface Week {
  week: number;
  topic: string;
  description?: string;
  subtopics: string[];
  activities: string[];
  resources: string[];
}

export interface Semester {
  semester: number;
  title: string;
  weeks: Week[];
  coreTopics: string[];
  assessments: string[];
}

export interface LearningOutcomes {
  remember: string[];
  understand: string[];
  apply: string[];
  analyze: string[];
  evaluate: string[];
  create: string[];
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

export interface AssessmentStrategy {
  formative: Assessment[];
  summative: Assessment[];
  rubrics: Rubric[];
  gradingBreakdown: Record<string, number>;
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

export interface Projects {
  mini: ProjectItem[];
  major: ProjectItem[];
  capstone: ProjectItem[];
}

export interface CareerRole {
  title: string;
  relevanceScore: number;
  requiredSkills: string[];
  coveredSkills: string[];
}

export interface IndustryMapping {
  roles: CareerRole[];
  skillsGapAnalysis: Array<{ skill: string; currentLevel: string; requiredLevel: string; recommendation: string }>;
  industryTrends: string[];
  salaryInsights: Array<{ role: string; entryLevel: string; midLevel: string; seniorLevel: string; currency: string }>;
}

export interface CareerPath {
  role: string;
  description: string;
  progression: string[];
  timeframe: string;
}

export interface CurriculumData {
  courseOverview: {
    title: string;
    description: string;
    objectives: string[];
    prerequisites: string[];
    totalCredits: number;
    totalHours: number;
    totalWeeks: number;
  };
  semesters: Semester[];
  learningOutcomes: LearningOutcomes;
  assessmentStrategy: AssessmentStrategy;
  projects: Projects;
  industryMapping: IndustryMapping;
  careerPaths: CareerPath[];
}

export interface Curriculum {
  _id: string;
  userId: string;
  courseName: string;
  domain: string;
  duration: string;
  skillLevel: string;
  targetAudience: string;
  industryFocus: string;
  weeklyHours: number;
  numberOfSemesters: number;
  curriculumData: CurriculumData;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface DashboardStats {
  totalCurricula: number;
  totalAssessments: number;
  totalExports: number;
  totalProjects: number;
}

export interface AdminStats extends DashboardStats {
  totalUsers: number;
}
