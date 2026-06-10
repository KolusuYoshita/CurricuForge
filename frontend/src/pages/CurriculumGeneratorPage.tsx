import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Zap, BookOpen, LayoutList, ChevronRight, ChevronLeft,
  Check, AlertTriangle, Users, Target, Clock, Layers
} from 'lucide-react';
import { curriculumService } from '../services';
import { CurriculumInput } from '../types';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';

const schema = z.object({
  courseName: z.string().min(2, 'Course name is required').max(200),
  domain: z.string().min(2, 'Domain is required').max(100),
  duration: z.string().min(1, 'Duration is required'),
  skillLevel: z.enum(['beginner', 'intermediate', 'advanced', 'expert']),
  targetAudience: z.string().min(2, 'Target audience is required').max(200),
  industryFocus: z.string().min(2, 'Industry focus is required').max(100),
  weeklyHours: z.number({ invalid_type_error: 'Required' }).min(1).max(40),
  numberOfSemesters: z.number({ invalid_type_error: 'Required' }).min(1).max(12),
});

type FormData = z.infer<typeof schema>;

const SECTIONS = [
  { key: 'learningOutcomes',  label: 'Learning Outcomes',   desc: "Bloom's Taxonomy outcomes",          icon: '🎯' },
  { key: 'assessmentStrategy', label: 'Assessment Strategy', desc: 'Formative, summative & rubrics',      icon: '📋' },
  { key: 'projects',          label: 'Projects',             desc: 'Mini, major & capstone projects',    icon: '🚀' },
  { key: 'industryAlignment', label: 'Industry Alignment',   desc: 'Role mapping & skill gap analysis',  icon: '🏭' },
  { key: 'careerPaths',       label: 'Career Paths',         desc: 'Career progression & timelines',     icon: '🗺️' },
] as const;

type SectionKey = typeof SECTIONS[number]['key'];

const domains = [
  'Computer Science', 'Data Science', 'Artificial Intelligence', 'Cybersecurity',
  'Cloud Computing', 'Web Development', 'Mobile Development', 'DevOps',
  'Business Administration', 'Marketing', 'Finance', 'Nursing',
  'Medicine', 'Engineering', 'Physics', 'Mathematics', 'Other',
];
const industryOptions = [
  'Technology', 'Healthcare', 'Finance', 'Education', 'Manufacturing',
  'Retail', 'Consulting', 'Government', 'Media', 'Energy', 'Other',
];

const SKILL_META: Record<string, { color: string; label: string }> = {
  beginner:     { color: 'border-green-400 bg-green-600',  label: 'Beginner' },
  intermediate: { color: 'border-blue-400 bg-blue-600',    label: 'Intermediate' },
  advanced:     { color: 'border-orange-400 bg-orange-600', label: 'Advanced' },
  expert:       { color: 'border-purple-400 bg-purple-600', label: 'Expert' },
};

const STEPS = [
  { label: 'Course Info',      icon: BookOpen,  desc: 'Name, domain & duration' },
  { label: 'Audience & Focus', icon: Users,     desc: 'Target audience & industry' },
  { label: 'AI Sections',      icon: LayoutList, desc: 'Optional AI-generated content' },
];

const Field: React.FC<{ label: string; required?: boolean; error?: string; children: React.ReactNode; span2?: boolean }> =
  ({ label, required, error, children, span2 }) => (
    <div className={span2 ? 'col-span-2' : 'col-span-1'}>
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1.5">{error}</p>}
    </div>
  );

const CurriculumGeneratorPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [backModal, setBackModal] = useState(false);
  const [selectedSections, setSelectedSections] = useState<Record<SectionKey, boolean>>({
    learningOutcomes: false,
    assessmentStrategy: false,
    projects: false,
    industryAlignment: false,
    careerPaths: false,
  });

  const { register, handleSubmit, watch, trigger, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { skillLevel: 'intermediate', weeklyHours: 10, numberOfSemesters: 2 },
  });

  const watchedSkill = watch('skillLevel');
  const watchedName  = watch('courseName');
  const watchedDomain = watch('domain');
  const selectedCount = Object.values(selectedSections).filter(Boolean).length;

  const toggleSection = (key: SectionKey) =>
    setSelectedSections(prev => ({ ...prev, [key]: !prev[key] }));

  const STEP_FIELDS: Record<number, (keyof FormData)[]> = {
    0: ['courseName', 'domain', 'duration', 'skillLevel'],
    1: ['targetAudience', 'industryFocus', 'weeklyHours', 'numberOfSemesters'],
  };

  const next = async () => {
    const valid = await trigger(STEP_FIELDS[step]);
    if (valid) { setError(''); setStep(s => s + 1); }
    else setError('Please fill all required fields.');
  };

  const handleGenerate = async () => {
    const data = await new Promise<FormData | null>(resolve => {
      handleSubmit((d) => resolve(d), () => resolve(null))();
    });
    if (!data) return;
    setGenerating(true);
    setError('');
    try {
      const { data: res } = await curriculumService.generate({
        ...(data as CurriculumInput),
        sections: selectedSections,
      } as any);
      toast.success('Curriculum generated successfully!');
      navigate(`/curriculum/${res.curriculum._id}`);
    } catch (err) {
      const e = err as AxiosError<{ message: string }>;
      setError(e.response?.data?.message || 'Generation failed. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleBack = () => {
    if (step === 0) { setBackModal(true); return; }
    setError(''); setStep(s => s - 1);
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Hero Banner ── */}
      <div className="bg-gradient-to-br from-primary-700 via-primary-600 to-indigo-700 px-6 pt-8 pb-16">
        <div className="max-w-5xl mx-auto">

          {/* Title */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <BookOpen size={20} className="text-white" />
            </div>
            <div>
              <p className="text-primary-200 text-xs font-semibold uppercase tracking-widest mb-0.5">Course Generator</p>
              <h1 className="text-2xl font-extrabold text-white leading-tight">Curriculum Generator</h1>
            </div>
          </div>

          {/* Stepper */}
          <div className="flex items-center justify-between">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              const done   = i < step;
              const active = i === step;
              return (
                <React.Fragment key={s.label}>
                  <div className="flex flex-col items-center gap-2 flex-shrink-0">
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                      active ? 'bg-white shadow-lg' : done ? 'bg-white/20' : 'bg-white/10'
                    }`}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                        active ? 'bg-primary-600 text-white' :
                        done   ? 'bg-green-400 text-white' : 'bg-white/20 text-white/60'
                      }`}>
                        {done ? <Check size={12} /> : <Icon size={12} />}
                      </div>
                      <div className="hidden sm:block">
                        <p className={`text-xs font-bold leading-none ${active ? 'text-primary-700' : done ? 'text-white' : 'text-white/50'}`}>{s.label}</p>
                        <p className={`text-[10px] mt-0.5 leading-none ${active ? 'text-primary-500' : 'text-white/40'}`}>{s.desc}</p>
                      </div>
                    </div>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className="flex-1 mx-3 h-0.5 rounded-full" style={{ background: i < step ? 'rgb(74 222 128)' : 'rgba(255,255,255,0.2)' }} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-5xl mx-auto px-6 -mt-8 pb-16">

        {/* Alerts */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-center gap-2 shadow-sm">
            <AlertTriangle size={15} className="flex-shrink-0" /> {error}
          </div>
        )}
        {generating && (
          <div className="mb-4 p-4 bg-primary-50 border border-primary-200 rounded-xl text-sm text-primary-800 flex items-center gap-3 shadow-sm">
            <div className="w-4 h-4 border-2 border-primary-600 border-t-transparent rounded-full animate-spin flex-shrink-0" />
            <div>
              <p className="font-semibold">Generating your curriculum…</p>
              <p className="text-xs text-primary-500 mt-0.5">
                {selectedCount > 0
                  ? `Course overview + ${selectedCount} optional section${selectedCount > 1 ? 's' : ''} (~${1 + selectedCount} min). Please do not close this page.`
                  : 'This may take ~20 seconds. Please do not close this page.'}
              </p>
            </div>
          </div>
        )}

        {/* ── Card ── */}
        <form onSubmit={e => e.preventDefault()}>
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

            {/* Card header */}
            <div className="flex items-center gap-3 px-8 py-4 border-b border-gray-100 bg-gray-50/60">
              {(() => { const Icon = STEPS[step].icon; return (
                <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                  <Icon size={15} className="text-primary-600" />
                </div>
              ); })()}
              <div>
                <h2 className="font-bold text-gray-900 text-sm">{STEPS[step].label}</h2>
                <p className="text-xs text-gray-400">{STEPS[step].desc}</p>
              </div>
              <span className="ml-auto text-xs text-gray-400 font-medium bg-gray-100 px-2.5 py-1 rounded-full">
                Step {step + 1} / {STEPS.length}
              </span>
            </div>

            {/* Card body */}
            <div className="px-8 py-8">

              {/* ── Step 1: Course Info ── */}
              {step === 0 && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 gap-x-6 gap-y-6">
                    <Field label="Course Name" required error={errors.courseName?.message} span2>
                      <input
                        {...register('courseName')}
                        className="input"
                        placeholder="e.g., Machine Learning Engineering"
                      />
                    </Field>

                    <Field label="Domain" required error={errors.domain?.message}>
                      <select {...register('domain')} className="input">
                        <option value="">Select domain…</option>
                        {domains.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </Field>

                    <Field label="Duration" required error={errors.duration?.message}>
                      <select {...register('duration')} className="input">
                        <option value="">Select duration…</option>
                        {['4 weeks', '6 weeks', '8 weeks', '3 months', '6 months', '1 semester', '2 semesters', '1 year', '2 years', '4 years'].map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </Field>
                  </div>

                  {/* Skill level visual selector */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Skill Level <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-4 gap-3">
                      {(['beginner', 'intermediate', 'advanced', 'expert'] as const).map(level => {
                        const meta = SKILL_META[level];
                        const active = watchedSkill === level;
                        return (
                          <label key={level} className="cursor-pointer">
                            <input {...register('skillLevel')} type="radio" value={level} className="sr-only" />
                            <div className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                              active ? `${meta.color} text-white shadow-md` : 'border-gray-200 bg-white hover:border-gray-300'
                            }`}>
                              {active && (
                                <span className="absolute top-2.5 right-2.5 w-4 h-4 bg-white/25 rounded-full flex items-center justify-center">
                                  <Check size={10} className="text-white" />
                                </span>
                              )}
                              <p className={`font-bold text-sm capitalize ${active ? 'text-white' : 'text-gray-800'}`}>{meta.label}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Summary pill */}
                  {watchedName && watchedDomain && (
                    <div className="bg-gradient-to-r from-primary-50 to-indigo-50 border border-primary-100 rounded-xl p-4 flex items-center gap-4">
                      <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <BookOpen size={18} className="text-primary-600" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-sm">{watchedName}</p>
                        <p className="text-xs text-gray-500 mt-0.5 capitalize">{watchedDomain} · {watchedSkill}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ── Step 2: Audience & Focus ── */}
              {step === 1 && (
                <div className="grid grid-cols-2 gap-x-6 gap-y-6">
                  <Field label="Target Audience" required error={errors.targetAudience?.message} span2>
                    <input
                      {...register('targetAudience')}
                      className="input"
                      placeholder="e.g., Final year CS undergraduates"
                    />
                  </Field>

                  <Field label="Industry Focus" required error={errors.industryFocus?.message}>
                    <select {...register('industryFocus')} className="input">
                      <option value="">Select industry…</option>
                      {industryOptions.map(i => <option key={i} value={i}>{i}</option>)}
                    </select>
                  </Field>

                  <div className="col-span-1" />

                  {/* Weekly hours & semesters as styled number cards */}
                  <div className="col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Schedule</label>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: 'Weekly Hours', icon: <Clock size={14} />, field: 'weeklyHours' as const, min: 1, max: 40, error: errors.weeklyHours?.message },
                        { label: 'Number of Semesters', icon: <Layers size={14} />, field: 'numberOfSemesters' as const, min: 1, max: 12, error: errors.numberOfSemesters?.message },
                      ].map(f => (
                        <div key={f.field} className="border-2 border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-colors">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-gray-400">{f.icon}</span>
                            <label className="text-xs font-bold text-gray-600">{f.label}</label>
                          </div>
                          <input
                            type="number"
                            {...register(f.field, { valueAsNumber: true })}
                            min={f.min} max={f.max}
                            className="w-full text-center font-extrabold text-3xl text-gray-800 border-0 bg-transparent focus:outline-none"
                          />
                          {f.error && <p className="text-red-500 text-xs mt-1 text-center">{f.error}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ── Step 3: AI Sections ── */}
              {step === 2 && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <Target size={15} className="text-primary-600" />
                      <h3 className="text-sm font-bold text-gray-800">Optional AI Sections</h3>
                    </div>
                    <div className="flex gap-4">
                      <button type="button"
                        onClick={() => setSelectedSections({ learningOutcomes: true, assessmentStrategy: true, projects: true, industryAlignment: true, careerPaths: true })}
                        className="text-xs text-primary-600 hover:underline font-semibold">
                        Select All
                      </button>
                      <button type="button"
                        onClick={() => setSelectedSections({ learningOutcomes: false, assessmentStrategy: false, projects: false, industryAlignment: false, careerPaths: false })}
                        className="text-xs text-gray-400 hover:text-gray-600 hover:underline">
                        Deselect All
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mb-5">Course overview and semester plan are always generated. Each additional section adds ~15–20 seconds.</p>

                  <div className="grid grid-cols-2 gap-3">
                    {SECTIONS.map(({ key, label, desc, icon }) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleSection(key)}
                        className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                          selectedSections[key]
                            ? 'border-primary-400 bg-primary-50'
                            : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                          selectedSections[key] ? 'bg-primary-600 border-primary-600' : 'border-gray-300'
                        }`}>
                          {selectedSections[key] && <Check size={11} className="text-white" />}
                        </div>
                        <span className="text-xl leading-none">{icon}</span>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">{label}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Summary */}
                  <div className="mt-6 p-4 bg-gradient-to-r from-primary-50 to-indigo-50 border border-primary-100 rounded-xl">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-gray-900">
                          {selectedCount === 0 ? 'Base curriculum only' : `Base + ${selectedCount} optional section${selectedCount > 1 ? 's' : ''}`}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Estimated time: ~{selectedCount === 0 ? '20 seconds' : `${1 + selectedCount} minute${selectedCount > 1 ? 's' : ''}`}
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-full border-4 border-primary-200 flex items-center justify-center bg-white">
                        <span className="text-sm font-extrabold text-primary-600">{Math.round((selectedCount / SECTIONS.length) * 100)}%</span>
                      </div>
                    </div>
                    <div className="mt-3 h-1.5 bg-white rounded-full overflow-hidden border border-primary-100">
                      <div
                        className="h-full bg-gradient-to-r from-primary-500 to-indigo-600 rounded-full transition-all duration-300"
                        style={{ width: `${(selectedCount / SECTIONS.length) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ── Card Footer / Navigation ── */}
            <div className="flex items-center justify-between px-8 py-4 border-t border-gray-100 bg-gray-50/40">
              <button
                type="button"
                onClick={handleBack}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-semibold text-sm hover:border-gray-300 hover:bg-gray-50 transition-all"
              >
                <ChevronLeft size={16} /> {step === 0 ? 'Cancel' : 'Back'}
              </button>

              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={next}
                  className="flex items-center gap-2 px-7 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 text-white font-semibold text-sm hover:from-primary-700 hover:to-indigo-700 transition-all shadow-md shadow-primary-200"
                >
                  Next Step <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={generating}
                  className="flex items-center gap-2 px-8 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 text-white font-bold text-sm hover:from-primary-700 hover:to-indigo-700 transition-all shadow-md shadow-primary-200 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {generating ? (
                    <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating…</>
                  ) : (
                    <><Zap size={16} /> Generate{selectedCount > 0 ? ` (+${selectedCount})` : ''}</>
                  )}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      <Modal isOpen={backModal} onClose={() => setBackModal(false)} title="Leave this page?" size="sm">
        <p className="text-gray-500 text-sm mb-5">Are you sure you want to go back? Your progress will be lost.</p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setBackModal(false)}>Stay</Button>
          <Button variant="danger" onClick={() => navigate(-1)}>Yes, Leave</Button>
        </div>
      </Modal>
    </div>
  );
};

export default CurriculumGeneratorPage;
