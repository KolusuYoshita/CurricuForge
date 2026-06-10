import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight, ChevronLeft, Zap, BookOpen, Settings, Target,
  Check, AlertTriangle, GraduationCap, Calendar, Award, Layers
} from 'lucide-react';
import { academicService } from '../services';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';

const DEGREES: Record<string, string[]> = {
  'Undergraduate (UG)': ['B.Tech', 'B.Sc', 'BCA', 'BBA', 'BA', 'B.Com', 'B.E'],
  'Postgraduate (PG)': ['M.Tech', 'MCA', 'MBA', 'M.Sc', 'MA', 'M.Com', 'M.E'],
  'Diploma': ['Diploma in Engineering', 'Diploma in CS', 'Diploma in ECE'],
  'PhD': ['PhD'],
  'Certification Program': ['PG Certificate', 'Certificate Program'],
};

const BRANCHES: Record<string, string[]> = {
  'B.Tech': ['Computer Science Engineering', 'Artificial Intelligence', 'AI & ML', 'Data Science', 'Information Technology', 'Electronics & Communication', 'Mechanical Engineering', 'Civil Engineering', 'Electrical Engineering', 'Chemical Engineering'],
  'B.E': ['Computer Science Engineering', 'Electronics & Communication', 'Mechanical Engineering', 'Civil Engineering', 'Electrical Engineering'],
  'B.Sc': ['Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'Statistics', 'Data Science'],
  'BCA': ['Computer Applications', 'Cloud Computing', 'Cybersecurity'],
  'BBA': ['General Management', 'Finance', 'HR', 'Marketing', 'International Business'],
  'MBA': ['Finance', 'HR', 'Marketing', 'Operations', 'Business Analytics', 'International Business'],
  'M.Tech': ['Computer Science', 'AI & ML', 'Data Science', 'VLSI Design', 'Structural Engineering', 'Power Systems'],
  'MCA': ['Computer Applications', 'Software Engineering', 'Cybersecurity'],
  'M.Sc': ['Computer Science', 'Mathematics', 'Physics', 'Data Science', 'Statistics'],
  'PhD': ['Computer Science', 'Engineering', 'Sciences', 'Management', 'Humanities'],
};

const DURATION: Record<string, string> = {
  'B.Tech': '4 Years', 'B.E': '4 Years', 'B.Sc': '3 Years', 'BCA': '3 Years',
  'BBA': '3 Years', 'BA': '3 Years', 'B.Com': '3 Years',
  'M.Tech': '2 Years', 'MCA': '2 Years', 'MBA': '2 Years', 'M.Sc': '2 Years',
  'MA': '2 Years', 'M.Com': '2 Years', 'M.E': '2 Years',
  'PhD': '3-5 Years', 'Diploma in Engineering': '3 Years',
  'PG Certificate': '1 Year', 'Certificate Program': '6 Months',
};

const SEMESTERS_BY_DURATION: Record<string, number[]> = {
  '4 Years': [1, 2, 3, 4, 5, 6, 7, 8],
  '3 Years': [1, 2, 3, 4, 5, 6],
  '2 Years': [1, 2, 3, 4],
  '3-5 Years': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  '1 Year': [1, 2],
  '6 Months': [1],
};

const YEARS_BY_DURATION: Record<string, string[]> = {
  '4 Years': ['1st Year', '2nd Year', '3rd Year', '4th Year'],
  '3 Years': ['1st Year', '2nd Year', '3rd Year'],
  '2 Years': ['1st Year', '2nd Year'],
  '3-5 Years': ['1st Year', '2nd Year', '3rd Year', '4th Year', '5th Year'],
  '1 Year': ['1st Year'],
  '6 Months': ['1st Year'],
};

const BLOOMS_LEVELS = [
  { level: 'Remember', color: 'bg-blue-100 text-blue-700 border-blue-300', dot: 'bg-blue-500', desc: 'Recall facts & concepts' },
  { level: 'Understand', color: 'bg-cyan-100 text-cyan-700 border-cyan-300', dot: 'bg-cyan-500', desc: 'Explain ideas or concepts' },
  { level: 'Apply', color: 'bg-green-100 text-green-700 border-green-300', dot: 'bg-green-500', desc: 'Use in new situations' },
  { level: 'Analyze', color: 'bg-yellow-100 text-yellow-700 border-yellow-300', dot: 'bg-yellow-500', desc: 'Draw connections' },
  { level: 'Evaluate', color: 'bg-orange-100 text-orange-700 border-orange-300', dot: 'bg-orange-500', desc: 'Justify decisions' },
  { level: 'Create', color: 'bg-purple-100 text-purple-700 border-purple-300', dot: 'bg-purple-500', desc: 'Produce new work' },
];

const GEN_OPTIONS = [
  { key: 'courseStructure', label: 'Course Structure', icon: '📐' },
  { key: 'semesterSubjects', label: 'Semester Subjects', icon: '📚' },
  { key: 'detailedSyllabus', label: 'Detailed Syllabus', icon: '📋' },
  { key: 'labExperiments', label: 'Lab Experiments', icon: '🔬' },
  { key: 'courseOutcomes', label: 'Course Outcomes (COs)', icon: '🎯' },
  { key: 'programOutcomes', label: 'Program Outcomes (POs)', icon: '🏆' },
  { key: 'assessmentMethods', label: 'Assessment Methods', icon: '📝' },
  { key: 'textbooks', label: 'Recommended Textbooks', icon: '📖' },
  { key: 'referenceBooks', label: 'Reference Books', icon: '🗂️' },
  { key: 'industryCertifications', label: 'Industry Certifications', icon: '🎓' },
  { key: 'miniProjects', label: 'Mini Projects', icon: '💡' },
  { key: 'majorProjects', label: 'Major Projects', icon: '🚀' },
  { key: 'internshipSuggestions', label: 'Internship Suggestions', icon: '💼' },
  { key: 'careerPathMapping', label: 'Career Path Mapping', icon: '🗺️' },
  { key: 'moocs', label: 'MOOCs / NPTEL / Coursera', icon: '🌐' },
];

const STEPS = [
  { label: 'Program Details', icon: BookOpen, desc: 'Degree & institution info' },
  { label: 'Structure', icon: Settings, desc: 'Semester & credits' },
  { label: 'AI Requirements', icon: Target, desc: 'Accreditation & Blooms' },
  { label: 'Generate Options', icon: Zap, desc: 'Select content to generate' },
];

const Field: React.FC<{ label: string; required?: boolean; children: React.ReactNode; hint?: string; span2?: boolean }> =
  ({ label, required, children, hint, span2 }) => (
    <div className={span2 ? 'col-span-2' : 'col-span-1'}>
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {hint && <p className="text-xs text-gray-400 mt-1.5">{hint}</p>}
    </div>
  );

const AcademicGeneratorPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [backModal, setBackModal] = useState(false);

  const [programType, setProgramType] = useState('');
  const [degree, setDegree] = useState('');
  const [branch, setBranch] = useState('');
  const [regulation, setRegulation] = useState('');
  const [academicYear, setAcademicYear] = useState('2025-26');

  const [currentYear, setCurrentYear] = useState('');
  const [semester, setSemester] = useState(0);
  const [totalCredits, setTotalCredits] = useState(160);
  const [theoryCredits, setTheoryCredits] = useState(100);
  const [labCredits, setLabCredits] = useState(30);
  const [projectCredits, setProjectCredits] = useState(20);
  const [internshipCredits, setInternshipCredits] = useState(10);

  const [accreditation, setAccreditation] = useState<string[]>([]);
  const [bloomsLevels, setBloomsLevels] = useState<string[]>(['Remember', 'Understand', 'Apply', 'Analyze']);

  const [generateOptions, setGenerateOptions] = useState<Record<string, boolean>>(
    Object.fromEntries(GEN_OPTIONS.map(o => [o.key, false]))
  );

  const duration = degree ? (DURATION[degree] || '4 Years') : '4 Years';
  const semesters = SEMESTERS_BY_DURATION[duration] || [1, 2, 3, 4, 5, 6, 7, 8];
  const years = YEARS_BY_DURATION[duration] || ['1st Year', '2nd Year', '3rd Year', '4th Year'];
  const branches = degree ? (BRANCHES[degree] || []) : [];

  const toggleAccreditation = (val: string) =>
    setAccreditation(p => p.includes(val) ? p.filter(x => x !== val) : [...p, val]);
  const toggleBlooms = (val: string) =>
    setBloomsLevels(p => p.includes(val) ? p.filter(x => x !== val) : [...p, val]);

  const validateStep = () => {
    if (step === 0 && (!programType || !degree || !branch || !regulation)) {
      setError('Please fill all required fields.'); return false;
    }
    if (step === 1 && (!currentYear || !semester)) {
      setError('Please select year and semester.'); return false;
    }
    setError(''); return true;
  };

  const next = () => { if (validateStep()) setStep(s => s + 1); };
  const handleBack = () => {
    if (step === 0) { setBackModal(true); return; }
    setError(''); setStep(s => s - 1);
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setError('');
    try {
      const payload = {
        programType, degree, branch, regulation, academicYear, currentYear,
        semester, totalCredits, theoryCredits, labCredits, projectCredits,
        internshipCredits, curriculumPattern: 'OBE Based',
        industryAlignment: [], accreditation, bloomsLevels,
        graduateAttributes: [], generateOptions,
      };
      const { data } = await academicService.generate(payload);
      toast.success('Curriculum generated successfully!');
      navigate(`/academic/${data.curriculum._id}`);
    } catch (err) {
      const e = err as AxiosError<{ message: string }>;
      setError(e.response?.data?.message || 'Generation failed. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const selectedOptionsCount = Object.values(generateOptions).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Page Header ── */}
      <div className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-purple-700 px-6 pt-8 pb-16">
        <div className="max-w-5xl mx-auto">

          {/* Title row */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <GraduationCap size={20} className="text-white" />
            </div>
            <div>
              <p className="text-indigo-200 text-xs font-semibold uppercase tracking-widest mb-0.5">Academic Curriculum</p>
              <h1 className="text-2xl font-extrabold text-white leading-tight">Academic Curriculum Generator</h1>
            </div>
          </div>

          {/* ── Stepper ── */}
          <div className="flex items-center justify-between">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              const done = i < step;
              const active = i === step;
              return (
                <React.Fragment key={s.label}>
                  {/* Step pill */}
                  <div className="flex flex-col items-center gap-2 flex-shrink-0">
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                      active ? 'bg-white shadow-lg' :
                      done  ? 'bg-white/20' : 'bg-white/10'
                    }`}>
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                        active ? 'bg-indigo-600 text-white' :
                        done   ? 'bg-green-400 text-white' : 'bg-white/20 text-white/60'
                      }`}>
                        {done ? <Check size={12} /> : <Icon size={12} />}
                      </div>
                      <div className="hidden sm:block">
                        <p className={`text-xs font-bold leading-none ${active ? 'text-indigo-700' : done ? 'text-white' : 'text-white/50'}`}>{s.label}</p>
                        <p className={`text-[10px] mt-0.5 leading-none ${active ? 'text-indigo-500' : 'text-white/40'}`}>{s.desc}</p>
                      </div>
                    </div>
                  </div>

                  {/* Connector */}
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
          <div className="mb-4 p-4 bg-indigo-50 border border-indigo-200 rounded-xl text-sm text-indigo-800 flex items-center gap-3 shadow-sm">
            <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin flex-shrink-0" />
            <div>
              <p className="font-semibold">Generating your curriculum…</p>
              <p className="text-xs text-indigo-500 mt-0.5">This may take 15–30 seconds. Please do not close this page.</p>
            </div>
          </div>
        )}

        {/* ── Card ── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

          {/* Card header */}
          <div className="flex items-center gap-3 px-8 py-4 border-b border-gray-100 bg-gray-50/60">
            {(() => { const Icon = STEPS[step].icon; return (
              <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                <Icon size={16} className="text-indigo-600" />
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

            {/* ── Step 1: Program Details ── */}
            {step === 0 && (
              <div className="grid grid-cols-2 gap-x-6 gap-y-6">
                <Field label="Program Type" required>
                  <select className="input" value={programType} onChange={e => { setProgramType(e.target.value); setDegree(''); setBranch(''); }}>
                    <option value="">Select program type…</option>
                    {Object.keys(DEGREES).map(p => <option key={p}>{p}</option>)}
                  </select>
                </Field>

                <Field label="Degree" required>
                  <select className="input" value={degree} onChange={e => { setDegree(e.target.value); setBranch(''); }} disabled={!programType}>
                    <option value="">Select degree…</option>
                    {(DEGREES[programType] || []).map(d => <option key={d}>{d}</option>)}
                  </select>
                </Field>

                <Field label="Branch / Specialization" required span2>
                  {branches.length > 0 ? (
                    <select className="input" value={branch} onChange={e => setBranch(e.target.value)} disabled={!degree}>
                      <option value="">Select branch…</option>
                      {branches.map(b => <option key={b}>{b}</option>)}
                    </select>
                  ) : (
                    <input className="input" placeholder="Enter branch / specialization" value={branch} onChange={e => setBranch(e.target.value)} disabled={!degree} />
                  )}
                </Field>

                <Field label="Academic Regulation" required>
                  <select className="input" value={regulation} onChange={e => setRegulation(e.target.value)}>
                    <option value="">Select regulation…</option>
                    {['Autonomous', 'JNTUH', 'JNTUK', 'Anna University', 'VTU', 'Mumbai University', 'Custom Regulation'].map(r => <option key={r}>{r}</option>)}
                  </select>
                </Field>

                <Field label="Academic Year">
                  <select className="input" value={academicYear} onChange={e => setAcademicYear(e.target.value)}>
                    {['2024-25', '2025-26', '2026-27', '2027-28'].map(y => <option key={y}>{y}</option>)}
                  </select>
                </Field>

                {degree && (
                  <Field label="Total Duration" hint="Auto-populated based on degree">
                    <div className="input bg-gray-50 text-gray-400 cursor-not-allowed flex items-center gap-2 select-none">
                      <Calendar size={14} className="text-gray-400 flex-shrink-0" /> {duration}
                    </div>
                  </Field>
                )}

                {degree && branch && regulation && (
                  <div className="col-span-2 mt-2 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <GraduationCap size={20} className="text-indigo-600" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{degree} — {branch}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{regulation} · {academicYear} · {duration}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── Step 2: Curriculum Structure ── */}
            {step === 1 && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 gap-x-6 gap-y-6">
                  <Field label="Current Year of Study" required>
                    <select className="input" value={currentYear} onChange={e => setCurrentYear(e.target.value)}>
                      <option value="">Select year…</option>
                      {years.map(y => <option key={y}>{y}</option>)}
                    </select>
                  </Field>
                  <Field label="Semester" required>
                    <select className="input" value={semester} onChange={e => setSemester(Number(e.target.value))}>
                      <option value={0}>Select semester…</option>
                      {semesters.map(s => <option key={s} value={s}>Semester {s}</option>)}
                    </select>
                  </Field>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Layers size={16} className="text-indigo-600" />
                    <h3 className="text-sm font-bold text-gray-800">Credit Distribution</h3>
                  </div>
                  <p className="text-xs text-gray-400 mb-4">Configure total credits across categories</p>
                  <div className="grid grid-cols-5 gap-4">
                    {[
                      { label: 'Total', val: totalCredits, set: setTotalCredits, accent: true },
                      { label: 'Theory', val: theoryCredits, set: setTheoryCredits, accent: false },
                      { label: 'Lab', val: labCredits, set: setLabCredits, accent: false },
                      { label: 'Project', val: projectCredits, set: setProjectCredits, accent: false },
                      { label: 'Internship', val: internshipCredits, set: setInternshipCredits, accent: false },
                    ].map(f => (
                      <div key={f.label} className={`rounded-xl p-4 text-center border-2 ${f.accent ? 'border-indigo-300 bg-indigo-50' : 'border-gray-200 bg-white hover:border-gray-300 transition-colors'}`}>
                        <label className={`text-xs font-bold block mb-2 ${f.accent ? 'text-indigo-600' : 'text-gray-500'}`}>{f.label}</label>
                        <input
                          type="number" value={f.val}
                          onChange={e => f.set(Number(e.target.value))}
                          min={0} max={300}
                          className={`w-full text-center font-extrabold text-2xl border-0 bg-transparent focus:outline-none ${f.accent ? 'text-indigo-700' : 'text-gray-800'}`}
                        />
                        <p className="text-[10px] text-gray-400 mt-1">credits</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Step 3: AI Requirements ── */}
            {step === 2 && (
              <div className="space-y-8">

                {/* Accreditation */}
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Award size={16} className="text-indigo-600" />
                    <h3 className="text-sm font-bold text-gray-800">Accreditation Mapping</h3>
                  </div>
                  <p className="text-xs text-gray-400 mb-4">Select the accreditation standards this curriculum should align to</p>
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { id: 'NBA', desc: 'National Board of Accreditation', color: 'border-blue-500 bg-blue-600' },
                      { id: 'NAAC', desc: 'National Assessment & Accreditation', color: 'border-green-500 bg-green-600' },
                      { id: 'ABET', desc: 'Accreditation Board for Engineering', color: 'border-purple-500 bg-purple-600' },
                    ].map(a => {
                      const selected = accreditation.includes(a.id);
                      return (
                        <button key={a.id} type="button" onClick={() => toggleAccreditation(a.id)}
                          className={`relative p-4 rounded-xl border-2 text-left transition-all ${selected ? `${a.color} text-white shadow-md` : 'border-gray-200 bg-white hover:border-gray-300'}`}>
                          {selected && (
                            <span className="absolute top-2.5 right-2.5 w-5 h-5 bg-white/25 rounded-full flex items-center justify-center">
                              <Check size={11} className="text-white" />
                            </span>
                          )}
                          <p className={`font-extrabold text-xl leading-none mb-1.5 ${selected ? 'text-white' : 'text-gray-800'}`}>{a.id}</p>
                          <p className={`text-xs leading-snug ${selected ? 'text-white/75' : 'text-gray-400'}`}>{a.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Bloom's Taxonomy */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <Target size={16} className="text-indigo-600" />
                      <h3 className="text-sm font-bold text-gray-800">Bloom's Taxonomy Levels</h3>
                    </div>
                    <div className="flex gap-4">
                      <button type="button" onClick={() => setBloomsLevels(BLOOMS_LEVELS.map(b => b.level))} className="text-xs text-indigo-600 hover:underline font-semibold">Select All</button>
                      <button type="button" onClick={() => setBloomsLevels([])} className="text-xs text-gray-400 hover:text-gray-600 hover:underline">Clear</button>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mb-4">Select the cognitive levels to target in this curriculum</p>
                  <div className="grid grid-cols-3 gap-3">
                    {BLOOMS_LEVELS.map(({ level, color, dot, desc }) => {
                      const selected = bloomsLevels.includes(level);
                      return (
                        <button key={level} type="button" onClick={() => toggleBlooms(level)}
                          className={`relative p-4 rounded-xl border-2 text-left transition-all ${selected ? `${color} shadow-sm` : 'bg-white border-gray-200 hover:border-gray-300'}`}>
                          {selected && (
                            <span className="absolute top-2.5 right-2.5 w-4 h-4 bg-white rounded-full flex items-center justify-center shadow-sm">
                              <Check size={9} className="text-green-600" />
                            </span>
                          )}
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${dot}`} />
                            <p className="font-bold text-sm">{level}</p>
                          </div>
                          <p className="text-xs opacity-70">{desc}</p>
                        </button>
                      );
                    })}
                  </div>
                  {bloomsLevels.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {bloomsLevels.map(l => (
                        <span key={l} className="text-xs bg-indigo-100 text-indigo-700 px-2.5 py-1 rounded-full font-medium">{l}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── Step 4: Generate Options ── */}
            {step === 3 && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Zap size={16} className="text-indigo-600" />
                    <h3 className="text-sm font-bold text-gray-800">AI Generation Options</h3>
                  </div>
                  <div className="flex gap-4">
                    <button type="button" onClick={() => setGenerateOptions(Object.fromEntries(GEN_OPTIONS.map(o => [o.key, true])))} className="text-xs text-indigo-600 hover:underline font-semibold">Select All</button>
                    <button type="button" onClick={() => setGenerateOptions(Object.fromEntries(GEN_OPTIONS.map(o => [o.key, false])))} className="text-xs text-gray-400 hover:text-gray-600 hover:underline">Deselect All</button>
                  </div>
                </div>
                <p className="text-xs text-gray-400 mb-5">Choose the content sections you want the AI to generate</p>

                <div className="grid grid-cols-3 gap-3">
                  {GEN_OPTIONS.map(opt => (
                    <label key={opt.key}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all select-none ${
                        generateOptions[opt.key] ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                      }`}>
                      <div className={`w-5 h-5 rounded-md border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                        generateOptions[opt.key] ? 'bg-indigo-600 border-indigo-600' : 'border-gray-300'
                      }`}>
                        {generateOptions[opt.key] && <Check size={11} className="text-white" />}
                      </div>
                      <input type="checkbox" className="sr-only" checked={generateOptions[opt.key]}
                        onChange={() => setGenerateOptions(p => ({ ...p, [opt.key]: !p[opt.key] }))} />
                      <span className="text-base leading-none">{opt.icon}</span>
                      <span className="text-sm font-medium text-gray-700">{opt.label}</span>
                    </label>
                  ))}
                </div>

                {/* Progress summary */}
                <div className="mt-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-gray-900">{selectedOptionsCount} of {GEN_OPTIONS.length} options selected</p>
                      <p className="text-xs text-gray-500 mt-0.5">{degree} · {branch} · Semester {semester}</p>
                    </div>
                    <div className="w-12 h-12 rounded-full border-4 border-indigo-200 flex items-center justify-center bg-white">
                      <span className="text-sm font-extrabold text-indigo-600">{Math.round((selectedOptionsCount / GEN_OPTIONS.length) * 100)}%</span>
                    </div>
                  </div>
                  <div className="mt-3 h-1.5 bg-white rounded-full overflow-hidden border border-indigo-100">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-300"
                      style={{ width: `${(selectedOptionsCount / GEN_OPTIONS.length) * 100}%` }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── Card Footer / Navigation ── */}
          <div className="flex items-center justify-between px-8 py-4 border-t border-gray-100 bg-gray-50/40">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-semibold text-sm hover:border-gray-300 hover:bg-gray-50 transition-all"
            >
              <ChevronLeft size={16} /> {step === 0 ? 'Cancel' : 'Back'}
            </button>

            {step < STEPS.length - 1 ? (
              <button
                onClick={next}
                className="flex items-center gap-2 px-7 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold text-sm hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md shadow-indigo-200"
              >
                Next Step <ChevronRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="flex items-center gap-2 px-8 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md shadow-indigo-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {generating ? (
                  <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating…</>
                ) : (
                  <><Zap size={16} /> Generate Curriculum</>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={backModal} onClose={() => setBackModal(false)} title="Leave this page?" size="sm">
        <p className="text-gray-500 text-sm mb-5">Are you sure you want to go back? Your progress will be lost.</p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setBackModal(false)}>Stay</Button>
          <Button variant="danger" onClick={() => navigate('/academic')}>Yes, Leave</Button>
        </div>
      </Modal>
    </div>
  );
};

export default AcademicGeneratorPage;
