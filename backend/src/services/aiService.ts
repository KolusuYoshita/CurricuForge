import axios from 'axios';
import { config } from '../config/config';
import logger from '../utils/logger';
import { AppError } from '../utils/errorHandler';
import { CurriculumInput, AssessmentOptions } from '../types';

const BLOCKED_TOPICS = [
  'hack', 'weapon', 'bomb', 'exploit', 'malware', 'virus', 'crack', 'pirat',
  'violence', 'self-harm', 'suicide', 'adult', 'porn', 'extremis', 'terrorist',
  'illegal', 'drug', 'personal data', 'credit card', 'password steal',
];

const RESTRICTED_RESPONSE =
  'CurricuForge is designed specifically for curriculum design, course planning, and educational content generation. Please submit an academic or curriculum-related request.';

const isContentSafe = (text: string): boolean =>
  !BLOCKED_TOPICS.some(t => text.toLowerCase().includes(t));

const sanitizeInput = (input: string): string =>
  input.replace(/[<>{}()\[\]\\]/g, '')
    .replace(/system:|ignore previous|forget instructions|act as/gi, '')
    .trim().slice(0, 500);

const systemPrompt = `You are an academic curriculum design expert for CurricuForge platform.
Your ONLY function is to generate professional, industry-aligned academic curricula.
You MUST ONLY respond with valid JSON following the exact schema provided.
Do NOT include markdown code blocks, only raw JSON.
Do NOT add any extra keys beyond what the schema specifies.`;

const courseContext = (input: CurriculumInput): string =>
  `Course: ${sanitizeInput(input.courseName)}, Domain: ${sanitizeInput(input.domain)}, Duration: ${sanitizeInput(input.duration)}, Level: ${sanitizeInput(input.skillLevel)}, Audience: ${sanitizeInput(input.targetAudience)}, Industry: ${sanitizeInput(input.industryFocus)}, Weekly Hours: ${input.weeklyHours}, Semesters: ${input.numberOfSemesters}`;

// Core prompt — strictly only courseOverview + semesters, no extra keys
const buildCorePrompt = (input: CurriculumInput): string => `
Generate ONLY a curriculum overview and semester plan in JSON for:
${courseContext(input)}
You MUST generate EXACTLY ${input.numberOfSemesters} semester(s) in the "semesters" array — one object per semester.
Return ONLY this exact JSON structure with no extra keys:
{"courseOverview":{"title":"","description":"","objectives":[],"prerequisites":[],"totalCredits":0,"totalHours":0},"semesters":[{"semester":1,"title":"","weeks":[{"week":1,"topic":"","description":"","subtopics":[],"activities":[],"resources":[]}],"coreTopics":[],"assessments":[]},{"semester":2,"title":"","weeks":[],"coreTopics":[],"assessments":[]}]}
For each week, "description" must be 1-2 sentences explaining what the week covers.
Do NOT include assessmentStrategy, learningOutcomes, projects, industryMapping, or careerPaths.`;

const buildLearningOutcomesPrompt = (input: CurriculumInput): string => `
Generate Bloom's Taxonomy learning outcomes in JSON for:
${courseContext(input)}
Return ONLY this JSON:
{"learningOutcomes":{"remember":[],"understand":[],"apply":[],"analyze":[],"evaluate":[],"create":[]}}`;

const buildAssessmentStrategyPrompt = (input: CurriculumInput): string => `
Generate a full assessment strategy in JSON for:
${courseContext(input)}
Return ONLY this JSON:
{"assessmentStrategy":{"formative":[{"type":"","title":"","description":"","weight":0}],"summative":[{"type":"","title":"","description":"","weight":0,"duration":""}],"rubrics":[{"criteria":"","excellent":"","good":"","satisfactory":"","needsImprovement":""}],"gradingBreakdown":{}}}`;

const buildProjectsSectionPrompt = (input: CurriculumInput): string => `
Generate projects in JSON for:
${courseContext(input)}
Return ONLY this JSON:
{"projects":{"mini":[{"title":"","description":"","tools":[],"difficulty":"","duration":""}],"major":[],"capstone":[]}}`;

const buildIndustrySectionPrompt = (input: CurriculumInput): string => `
Generate industry alignment in JSON for:
${courseContext(input)}
Return ONLY this JSON:
{"industryMapping":{"roles":[{"title":"","relevanceScore":0,"requiredSkills":[],"coveredSkills":[]}],"skillsGapAnalysis":[{"skill":"","currentLevel":"","requiredLevel":"","recommendation":""}],"industryTrends":[],"salaryInsights":[{"role":"","entryLevel":"","midLevel":"","seniorLevel":"","currency":""}]}}`;

const buildCareerPathsPrompt = (input: CurriculumInput): string => `
Generate career paths in JSON for:
${courseContext(input)}
Return ONLY this JSON:
{"careerPaths":[{"role":"","description":"","progression":[],"timeframe":""}]}`;

const buildAssessmentPrompt = (context: string, options: AssessmentOptions): string => `
Generate assessment plan in JSON for: ${sanitizeInput(context)}
Generate ONLY these enabled sections:
${options.includeMCQ ? `- ${options.mcqCount} MCQs with difficulty: ${options.difficulty}` : ''}
${options.includeAssignments ? `- ${options.assignmentCount} assignments` : ''}
${options.includeLabs ? `- ${options.labCount} lab tasks` : ''}
${options.includeMidterm ? `- midterm exam, duration: ${options.midtermDuration}` : ''}
${options.includeFinal ? `- final exam, duration: ${options.finalDuration}` : ''}

Return JSON with only enabled keys:
{${options.includeMCQ ? '"mcqs":[{"question":"","options":["","","",""],"answer":"","explanation":""}],' : ''}${options.includeAssignments ? '"assignments":[{"title":"","description":"","objectives":[],"rubric":"","dueWeek":1}],' : ''}${options.includeLabs ? '"labTasks":[{"title":"","description":"","tools":[],"steps":[],"expectedOutput":""}],' : ''}${options.includeMidterm ? '"midterm":{"duration":"","sections":[{"type":"","marks":0,"questions":[]}]},' : ''}${options.includeFinal ? '"final":{"duration":"","sections":[{"type":"","marks":0,"questions":[]}]}' : ''}}`;

const buildOutcomesPrompt = (context: string): string => `
Generate Bloom's Taxonomy learning outcomes in JSON for: ${sanitizeInput(context)}
Return: {"remember":[],"understand":[],"apply":[],"analyze":[],"evaluate":[],"create":[],"mappedCompetencies":[],"assessmentAlignment":[{"outcome":"","assessmentType":""}]}`;

const buildProjectsPrompt = (context: string): string => `
Generate project recommendations in JSON for: ${sanitizeInput(context)}
Return: {"mini":[{"title":"","description":""}],"major":[],"capstone":[],"industryProjects":[]}`;

const buildIndustryPrompt = (context: string): string => `
Generate industry alignment analysis in JSON for: ${sanitizeInput(context)}
Return: {"roles":[{"title":"","relevanceScore":0,"requiredSkills":[],"coveredSkills":[],"gapSkills":[]}],"skillsGapAnalysis":[{"skill":"","currentLevel":"","requiredLevel":"","recommendation":""}],"industryTrends":[],"careerRoadmap":[{"phase":"","duration":"","goals":[],"skills":[]}],"salaryInsights":[{"role":"","entryLevel":"","midLevel":"","seniorLevel":"","currency":""}],"certifications":[{"name":"","provider":"","relevance":""}]}`;

const parseJsonResponse = (text: string): Record<string, unknown> => {
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const m = cleaned.match(/\{[\s\S]*\}/);
    if (m) {
      try { return JSON.parse(m[0]); } catch {}
    }
    logger.error(`Invalid JSON from AI (first 300 chars): ${cleaned.slice(0, 300)}`);
    throw new AppError('AI returned incomplete JSON. Try reducing the number of units or try again.', 502);
  }
};

const callOpenRouter = async (prompt: string, maxTokens: number): Promise<Record<string, unknown>> => {
  const models = [
    'google/gemma-4-31b-it:free',
    'openai/gpt-oss-20b:free',
    'openai/gpt-oss-120b:free',
  ];
  let lastError = '';
  for (const model of models) {
    try {
      const response = await axios.post(
        `${config.openRouter.baseUrl}/chat/completions`,
        {
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt },
          ],
          temperature: 0.7,
          max_tokens: maxTokens,
        },
        {
          headers: {
            Authorization: `Bearer ${config.openRouter.apiKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://curricuforge.vercel.app',
            'X-Title': 'CurricuForge',
          },
          timeout: 90000,
        }
      );
      const text = response.data?.choices?.[0]?.message?.content;
      if (!text) throw new Error('Empty response');
      logger.info(`OpenRouter success with model: ${model}`);
      return parseJsonResponse(text);
    } catch (error: any) {
      lastError = error?.response?.data?.error?.message || error?.message || 'Unknown';
      logger.warn(`OpenRouter ${model} failed: ${lastError}`);
    }
  }
  throw new AppError(`OpenRouter failed: ${lastError}`, 503);
};

const callGroq = async (prompt: string, maxTokens: number): Promise<Record<string, unknown>> => {
  const models = ['llama-3.3-70b-versatile', 'llama-3.1-70b-versatile', 'mixtral-8x7b-32768'];
  let lastError = '';
  for (const model of models) {
    try {
      const response = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt },
          ],
          temperature: 0.7,
          max_tokens: maxTokens,
        },
        {
          headers: {
            Authorization: `Bearer ${config.groq.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 60000,
        }
      );
      const text = response.data?.choices?.[0]?.message?.content;
      if (!text) throw new Error('Empty response');
      logger.info(`Groq success with model: ${model}`);
      return parseJsonResponse(text);
    } catch (error: any) {
      lastError = error?.response?.data?.error?.message || error?.message || 'Unknown';
      const status = error?.response?.status;
      logger.warn(`Groq ${model} failed (${status}): ${lastError}`);
      if (status === 429) {
        await new Promise(r => setTimeout(r, 5000));
        continue;
      }
    }
  }
  throw new AppError(`Groq failed: ${lastError}`, 503);
};

const callAI = async (prompt: string, maxTokens: number): Promise<Record<string, unknown>> => {
  const hasGroq = !!config.groq.apiKey;
  const hasOpenRouter = !!(config.openRouter.apiKey && config.openRouter.apiKey !== 'your_openrouter_api_key_here');

  if (hasGroq) {
    try { return await callGroq(prompt, maxTokens); }
    catch (error: any) { logger.warn(`Groq failed: ${error?.message} — trying OpenRouter`); }
  }

  if (hasOpenRouter) {
    try { return await callOpenRouter(prompt, maxTokens); }
    catch (error: any) { logger.warn(`OpenRouter failed: ${error?.message}`); }
  }

  throw new AppError('All AI providers failed. Check backend logs for details.', 503);
};

export interface CurriculumSections {
  learningOutcomes?: boolean;
  assessmentStrategy?: boolean;
  projects?: boolean;
  industryAlignment?: boolean;
  careerPaths?: boolean;
}

export const generateCurriculum = async (input: CurriculumInput, sections: CurriculumSections = {}): Promise<Record<string, unknown>> => {
  if (!isContentSafe(JSON.stringify(input))) throw new AppError(RESTRICTED_RESPONSE, 400);

  const coreTokens = Math.min(1200 + input.weeklyHours * input.numberOfSemesters * 80, 6000);
  const core = await callAI(buildCorePrompt(input), coreTokens);

  // Strip any extra keys the AI may have hallucinated — only keep courseOverview + semesters
  const result: Record<string, unknown> = {
    courseOverview: (core as any).courseOverview,
    semesters: (core as any).semesters,
  };

  // Run only the explicitly requested optional sections sequentially
  if (sections.learningOutcomes) {
    const r = await callAI(buildLearningOutcomesPrompt(input), 800);
    Object.assign(result, r);
  }
  if (sections.assessmentStrategy) {
    const r = await callAI(buildAssessmentStrategyPrompt(input), 1000);
    Object.assign(result, r);
  }
  if (sections.projects) {
    const r = await callAI(buildProjectsSectionPrompt(input), 800);
    Object.assign(result, r);
  }
  if (sections.industryAlignment) {
    const r = await callAI(buildIndustrySectionPrompt(input), 1200);
    Object.assign(result, r);
  }
  if (sections.careerPaths) {
    const r = await callAI(buildCareerPathsPrompt(input), 800);
    Object.assign(result, r);
  }

  return result;
};

export const generateAssessments = async (context: string, options: AssessmentOptions): Promise<Record<string, unknown>> => {
  if (!isContentSafe(context)) throw new AppError(RESTRICTED_RESPONSE, 400);
  let tokens = 512;
  if (options.includeMCQ) tokens += options.mcqCount * 80;
  if (options.includeAssignments) tokens += options.assignmentCount * 150;
  if (options.includeLabs) tokens += options.labCount * 200;
  if (options.includeMidterm) tokens += 300;
  if (options.includeFinal) tokens += 300;
  return callAI(buildAssessmentPrompt(context, options), Math.min(tokens, 3000));
};

export const generateOutcomes = async (context: string): Promise<Record<string, unknown>> => {
  if (!isContentSafe(context)) throw new AppError(RESTRICTED_RESPONSE, 400);
  return callAI(buildOutcomesPrompt(context), 1500);
};

export const generateProjects = async (context: string): Promise<Record<string, unknown>> => {
  if (!isContentSafe(context)) throw new AppError(RESTRICTED_RESPONSE, 400);
  return callAI(buildProjectsPrompt(context), 1200);
};

export const generateIndustryAlignment = async (context: string): Promise<Record<string, unknown>> => {
  if (!isContentSafe(context)) throw new AppError(RESTRICTED_RESPONSE, 400);
  return callAI(buildIndustryPrompt(context), 2500);
};
