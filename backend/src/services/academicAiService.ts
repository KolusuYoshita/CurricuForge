import axios from 'axios';
import { config } from '../config/config';
import logger from '../utils/logger';
import { AppError } from '../utils/errorHandler';

export interface AcademicInput {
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
}

const systemPrompt = `You are a senior academic curriculum designer with expertise in university-level syllabus design for Indian and international universities.
You design curricula aligned with NBA, NAAC, ABET accreditation standards and OBE (Outcome Based Education) frameworks.
You MUST respond with ONLY valid raw JSON. No markdown, no explanation, no code blocks.`;

const parseJson = (text: string): Record<string, unknown> => {
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  try { return JSON.parse(cleaned); }
  catch {
    const m = cleaned.match(/\{[\s\S]*\}/);
    if (m) return JSON.parse(m[0]);
    throw new AppError('AI returned invalid JSON', 502);
  }
};

const callGroq = async (prompt: string, maxTokens: number): Promise<Record<string, unknown>> => {
  const models = ['llama-3.3-70b-versatile', 'llama-3.1-70b-versatile'];
  let lastError = '';
  for (const model of models) {
    try {
      const res = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        { model, messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }], temperature: 0.4, max_tokens: maxTokens },
        { headers: { Authorization: `Bearer ${config.groq.apiKey}`, 'Content-Type': 'application/json' }, timeout: 60000 }
      );
      const text = res.data?.choices?.[0]?.message?.content;
      if (!text) throw new Error('Empty response');
      logger.info(`Academic AI success: ${model}`);
      return parseJson(text);
    } catch (e: any) {
      lastError = e?.response?.data?.error?.message || e?.message || 'Unknown';
      logger.warn(`Groq ${model} failed: ${lastError}`);
      if (e?.response?.status === 429) await new Promise(r => setTimeout(r, 5000));
    }
  }
  throw new AppError(`AI failed: ${lastError}`, 503);
};

const ctx = (i: AcademicInput) =>
  `${i.degree} in ${i.branch} | ${i.programType} | Semester ${i.semester} (${i.currentYear}) | Regulation: ${i.regulation} | Pattern: ${i.curriculumPattern} | Industry: ${i.industryAlignment.join(', ')} | Accreditation: ${i.accreditation.join(', ')}`;

const buildSubjectTablePrompt = (i: AcademicInput): string => `
Generate a realistic university semester subject table for: ${ctx(i)}
Theory Credits available: ${i.theoryCredits}, Lab Credits: ${i.labCredits}, Project Credits: ${i.projectCredits}, Internship Credits: ${i.internshipCredits}, Total: ${i.totalCredits}

Return ONLY this JSON (generate 5-8 subjects, realistic subject codes like ${i.degree.replace(/[^A-Z]/gi, '').slice(0, 2).toUpperCase()}${i.semester}01):
{"subjects":[{"code":"","name":"","type":"Theory|Lab|Project|Internship","ltp":"3-1-0","credits":0,"hoursPerWeek":0,"category":"Core|Elective|Open Elective|Lab|Project"}]}`;

const buildProgramSummaryPrompt = (i: AcademicInput): string => `
Generate program summary for: ${ctx(i)}
Return ONLY this JSON:
{"programSummary":{"title":"","duration":"","totalSemesters":0,"vision":"","mission":"","peos":[""],"pos":[""],"psOs":[""]}}`;

const buildCourseDetailsPrompt = (i: AcademicInput, subject: { code: string; name: string; type: string; credits: number }, units: number, opts: Record<string, boolean>): string => {
  if (subject.type === 'Project') {
    return `You are generating mini project recommendations for university students.
Course: ${subject.name} (${subject.code}), ${subject.credits} credits
Context: ${ctx(i)}

Generate exactly 8 realistic, specific, industry-relevant mini project ideas that students can build in 4-8 weeks.
Each project must have a specific real-world title (not generic) and a 2-3 sentence description covering what it does, tech involved, and real-world use.

Return ONLY valid JSON:
{"courseDetails":{"code":"${subject.code}","name":"${subject.name}","credits":${subject.credits},"type":"Project","projects":[{"title":"<specific project name>","description":"<2-3 sentences: what it does, technologies, real-world application>"},{"title":"<specific project name>","description":"<2-3 sentences>"},{"title":"<specific project name>","description":"<2-3 sentences>"},{"title":"<specific project name>","description":"<2-3 sentences>"},{"title":"<specific project name>","description":"<2-3 sentences>"},{"title":"<specific project name>","description":"<2-3 sentences>"},{"title":"<specific project name>","description":"<2-3 sentences>"},{"title":"<specific project name>","description":"<2-3 sentences>"}]}}`;
  }
  if (subject.type === 'Internship') {
    return `You are generating internship opportunity recommendations for university students.
Course: ${subject.name} (${subject.code}), ${subject.credits} credits
Context: ${ctx(i)}

Generate exactly 8 realistic, specific internship opportunities at real company types (startups, MNCs, research labs, gov orgs) relevant to this course.
Each internship must have a specific role title with company type and a 2-3 sentence description covering the role, tasks, skills gained, and career benefit.

Return ONLY valid JSON:
{"courseDetails":{"code":"${subject.code}","name":"${subject.name}","credits":${subject.credits},"type":"Internship","internships":[{"title":"<Role - Company Type>","description":"<2-3 sentences: tasks, skills gained, career benefit>"},{"title":"<Role - Company Type>","description":"<2-3 sentences>"},{"title":"<Role - Company Type>","description":"<2-3 sentences>"},{"title":"<Role - Company Type>","description":"<2-3 sentences>"},{"title":"<Role - Company Type>","description":"<2-3 sentences>"},{"title":"<Role - Company Type>","description":"<2-3 sentences>"},{"title":"<Role - Company Type>","description":"<2-3 sentences>"},{"title":"<Role - Company Type>","description":"<2-3 sentences>"}]}}`;
  }
  if (subject.type === 'Lab') {
    return `Generate lab manual for: ${subject.name} (${subject.code}), ${subject.credits} credits. Context: ${ctx(i)}
Include 10-12 lab experiments with title and objective.
Return ONLY this JSON:
{"courseDetails":{"code":"","name":"","credits":0,"type":"Lab","labExperiments":[{"no":1,"title":"","objective":""}]}}`;
  }
  return `Generate DETAILED course content for: ${subject.name} (${subject.code}), Theory, ${subject.credits} credits, ${units} units.
Context: ${ctx(i)}
Each unit needs: 5-7 topics, 6-8 subtopics, 4-5 learningOutcomes, 8-12 hours.
${opts.courseOutcomes ? 'Include 5-6 COs mapped to Bloom\'s taxonomy.' : ''}
${opts.assessmentMethods ? 'Include 3 internal assessment types with marks.' : ''}
${opts.textbooks ? 'Include 3 recommended textbooks with author, publisher, year.' : ''}
${opts.referenceBooks ? 'Include 3 reference books.' : ''}
${opts.industryCertifications ? 'Include 3-4 relevant industry certifications.' : ''}
${opts.moocs ? 'Include 3-4 NPTEL/Coursera MOOC suggestions (platform, courseName).' : ''}
Return ONLY this JSON:
{"courseDetails":{"code":"","name":"","credits":0,"type":"","prerequisites":[],"objectives":[],"outcomes":[{"co":"CO1","statement":"","bloomsLevel":""}],"units":[{"unitNo":1,"title":"","hours":0,"topics":[],"subtopics":[],"learningOutcomes":[]}],"assessments":{"internal":[{"type":"","marks":0,"description":""}],"external":{"marks":0,"duration":""}},"textbooks":[{"title":"","author":"","publisher":"","year":0}],"references":[{"title":"","author":"","publisher":"","year":0}],"certifications":[""],"moocs":[{"platform":"","courseName":"","url":""}]}}`;
};

const buildIndustryReadinessPrompt = (i: AcademicInput): string => `
Analyze industry readiness for: ${ctx(i)}
Return ONLY this JSON:
{"industryReadiness":{"overallScore":0,"skillsCoverage":[{"skill":"","coverage":0}],"gapAreas":[""],"recommendations":[""],"futureSkills":{"AI":0,"Cloud":0,"CyberSecurity":0,"DataScience":0,"DevOps":0},"accreditationCompliance":{"NBA":0,"NAAC":0,"ABET":0},"careerPaths":[{"role":"","relevance":0,"skills":[""]}]}}`;

export const generateAcademicCurriculum = async (input: AcademicInput): Promise<Record<string, unknown>> => {
  const result: Record<string, unknown> = {};
  const opts = input.generateOptions;

  // Always generate subject table
  const subjectData = await callGroq(buildSubjectTablePrompt(input), 1500);
  Object.assign(result, subjectData);

  // Program summary
  if (opts.programOutcomes || opts.courseStructure) {
    const summary = await callGroq(buildProgramSummaryPrompt(input), 1000);
    Object.assign(result, summary);
  }

  // Industry readiness
  if (opts.careerPathMapping || opts.industryAlignment) {
    const readiness = await callGroq(buildIndustryReadinessPrompt(input), 1000);
    Object.assign(result, readiness);
  }

  return result;
};

export const generateCourseDetail = async (
  input: AcademicInput,
  subject: { code: string; name: string; type: string; credits: number },
  units: number,
  opts: Record<string, boolean>
): Promise<Record<string, unknown>> => {
  const tokens = subject.type === 'Project' || subject.type === 'Internship' ? 1800
    : subject.type === 'Lab' ? 2000
    : 6000;
  return callGroq(buildCourseDetailsPrompt(input, subject, units, opts), tokens);
};
