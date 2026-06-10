import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BookOpen, Download, Trash2, Copy, ArrowLeft, ChevronDown, ChevronUp,
  Target, ClipboardList, FolderOpen, BarChart3, CheckCircle, Clock,
  Zap, TrendingUp, Award, Calendar, Users, Layers, ChevronRight
} from 'lucide-react';
import { curriculumService, exportService } from '../services';
import { Curriculum, Semester, ProjectItem } from '../types';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Modal from '../components/ui/Modal';
import { formatDate, skillLevelColor, downloadFile } from '../utils/helpers';
import toast from 'react-hot-toast';

/* ── small helpers ── */
const SKILL_GRADIENT: Record<string, string> = {
  beginner:     'from-green-500 to-emerald-600',
  intermediate: 'from-blue-500 to-indigo-600',
  advanced:     'from-orange-500 to-amber-600',
  expert:       'from-purple-500 to-violet-700',
};

const BLOOMS_STYLE: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  remember:   { bg: 'bg-blue-50',   border: 'border-blue-200',   text: 'text-blue-700',   dot: 'bg-blue-500' },
  understand: { bg: 'bg-cyan-50',   border: 'border-cyan-200',   text: 'text-cyan-700',   dot: 'bg-cyan-500' },
  apply:      { bg: 'bg-green-50',  border: 'border-green-200',  text: 'text-green-700',  dot: 'bg-green-500' },
  analyze:    { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700', dot: 'bg-yellow-500' },
  evaluate:   { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', dot: 'bg-orange-500' },
  create:     { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', dot: 'bg-purple-500' },
};

const DIFFICULTY_STYLE: Record<string, string> = {
  easy:   'bg-green-100 text-green-700',
  medium: 'bg-yellow-100 text-yellow-700',
  hard:   'bg-red-100 text-red-700',
};

const SectionCard: React.FC<{ title: string; icon: React.ReactNode; iconBg?: string; children: React.ReactNode }> =
  ({ title, icon, iconBg = 'bg-primary-100', children }) => (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50/60">
        <div className={`w-8 h-8 ${iconBg} rounded-lg flex items-center justify-center flex-shrink-0`}>{icon}</div>
        <h3 className="font-bold text-gray-900 text-sm">{title}</h3>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );

const CurriculumViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [curriculum, setCurriculum] = useState<Curriculum | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedSemester, setExpandedSemester] = useState<number | null>(0);
  const [deleteModal, setDeleteModal] = useState(false);
  const [exporting, setExporting] = useState<'pdf' | 'docx' | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await curriculumService.getOne(id!);
        setCurriculum(data.curriculum);
      } catch { navigate('/history'); }
      finally { setLoading(false); }
    })();
  }, [id]);

  const handleDelete = async () => {
    try { await curriculumService.delete(id!); toast.success('Curriculum deleted'); navigate('/history'); }
    catch { toast.error('Delete failed'); }
  };

  const handleDuplicate = async () => {
    try {
      const { data } = await curriculumService.duplicate(id!);
      toast.success('Curriculum duplicated');
      navigate(`/curriculum/${data.curriculum._id}`);
    } catch { toast.error('Duplicate failed'); }
  };

  const handleExport = async (type: 'pdf' | 'docx') => {
    setExporting(type);
    try {
      const { data } = type === 'pdf'
        ? await exportService.exportPDF(id!)
        : await exportService.exportDOCX(id!);
      downloadFile(data, `${curriculum?.courseName}_curriculum.${type}`);
      toast.success(`${type.toUpperCase()} exported!`);
    } catch { toast.error('Export failed'); }
    finally { setExporting(null); }
  };

  if (loading) return <LoadingSpinner text="Loading curriculum..." />;
  if (!curriculum) return null;

  const cd = curriculum.curriculumData;
  const gradient = SKILL_GRADIENT[curriculum.skillLevel] || 'from-primary-500 to-indigo-600';

  const tabs = [
    { id: 'overview',   label: 'Overview',   icon: <BookOpen size={14} /> },
    { id: 'semesters',  label: 'Curriculum',  icon: <Clock size={14} /> },
    ...(cd.learningOutcomes   ? [{ id: 'outcomes',    label: 'Outcomes',    icon: <Target size={14} /> }] : []),
    ...(cd.assessmentStrategy ? [{ id: 'assessments', label: 'Assessments', icon: <ClipboardList size={14} /> }] : []),
    ...(cd.projects           ? [{ id: 'projects',    label: 'Projects',    icon: <FolderOpen size={14} /> }] : []),
    ...((cd.industryMapping || cd.careerPaths) ? [{ id: 'industry', label: 'Industry', icon: <BarChart3 size={14} /> }] : []),
  ];

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Hero Banner ── */}
      <div className={`bg-gradient-to-br ${gradient} px-6 pt-8 pb-20`}>
        <div className="max-w-6xl mx-auto">

          {/* Back */}
          <button
            onClick={() => navigate('/history')}
            className="flex items-center gap-1.5 text-white/70 hover:text-white text-sm font-medium mb-6 transition-colors"
          >
            <ArrowLeft size={16} /> Back to History
          </button>

          {/* Title row */}
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0 ring-4 ring-white/20">
                <BookOpen size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-white leading-tight">{curriculum.courseName}</h1>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-white/70 text-sm">{curriculum.domain}</span>
                  <span className="text-white/40">·</span>
                  <span className="text-white/70 text-sm capitalize">{curriculum.skillLevel}</span>
                  <span className="text-white/40">·</span>
                  <span className="text-white/70 text-sm">{curriculum.duration}</span>
                  <span className="text-white/40">·</span>
                  <span className="text-white/60 text-xs">{formatDate(curriculum.createdAt)}</span>
                </div>
                {/* Meta pills */}
                <div className="flex flex-wrap gap-2 mt-3">
                  {[
                    { icon: <Users size={11} />, label: curriculum.targetAudience },
                    { icon: <BarChart3 size={11} />, label: curriculum.industryFocus },
                    { icon: <Clock size={11} />, label: `${curriculum.weeklyHours}h/week` },
                    { icon: <Layers size={11} />, label: `${curriculum.numberOfSemesters} semester${curriculum.numberOfSemesters > 1 ? 's' : ''}` },
                  ].map(m => (
                    <span key={m.label} className="flex items-center gap-1.5 text-xs bg-white/15 text-white/90 px-2.5 py-1 rounded-full">
                      {m.icon} {m.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2 lg:flex-shrink-0">
              <button onClick={handleDuplicate} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition-all">
                <Copy size={14} /> Duplicate
              </button>
              <button onClick={() => handleExport('pdf')} disabled={exporting === 'pdf'} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition-all disabled:opacity-60">
                <Download size={14} /> {exporting === 'pdf' ? 'Exporting…' : 'PDF'}
              </button>
              <button onClick={() => handleExport('docx')} disabled={exporting === 'docx'} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition-all disabled:opacity-60">
                <Download size={14} /> {exporting === 'docx' ? 'Exporting…' : 'DOCX'}
              </button>
              <button onClick={() => setDeleteModal(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/30 hover:bg-red-500/50 text-white text-sm font-semibold transition-all">
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-10 pb-16">

        {/* ── Tab Bar ── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm mb-6 overflow-hidden">
          <div className="flex overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold whitespace-nowrap border-b-2 transition-all flex-shrink-0 ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600 bg-primary-50/50'
                    : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Overview Tab ── */}
        {activeTab === 'overview' && cd.courseOverview && (
          <div className="space-y-5">
            {/* Summary cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Total Credits', value: cd.courseOverview.totalCredits, icon: <Award size={18} />, color: 'bg-indigo-100 text-indigo-600' },
                { label: 'Total Hours',   value: cd.courseOverview.totalHours,   icon: <Clock size={18} />,  color: 'bg-green-100 text-green-600' },
                { label: 'Semesters',     value: cd.semesters?.length || 0,      icon: <Layers size={18} />, color: 'bg-orange-100 text-orange-600' },
                { label: 'Weekly Hours',  value: `${curriculum.weeklyHours}h`,   icon: <Calendar size={18} />, color: 'bg-purple-100 text-purple-600' },
              ].map(stat => (
                <div key={stat.label} className="bg-white rounded-2xl border border-gray-200 p-5 flex items-center gap-4">
                  <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center flex-shrink-0`}>{stat.icon}</div>
                  <div>
                    <p className="text-xs text-gray-400 font-medium">{stat.label}</p>
                    <p className="text-xl font-extrabold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <SectionCard title="Course Description" icon={<BookOpen size={15} className="text-primary-600" />}>
              <p className="text-gray-600 leading-relaxed text-sm">{cd.courseOverview.description}</p>
            </SectionCard>

            {cd.courseOverview.objectives?.length > 0 && (
              <SectionCard title="Learning Objectives" icon={<Target size={15} className="text-green-600" />} iconBg="bg-green-100">
                <ul className="space-y-2.5">
                  {cd.courseOverview.objectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                      <CheckCircle size={15} className="text-green-500 flex-shrink-0 mt-0.5" /> {obj}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            )}

            {cd.courseOverview.prerequisites?.length > 0 && (
              <SectionCard title="Prerequisites" icon={<Zap size={15} className="text-orange-600" />} iconBg="bg-orange-100">
                <div className="flex flex-wrap gap-2">
                  {cd.courseOverview.prerequisites.map((p, i) => (
                    <span key={i} className="flex items-center gap-1.5 text-sm bg-orange-50 text-orange-700 border border-orange-100 px-3 py-1.5 rounded-xl font-medium">
                      <ChevronRight size={12} /> {p}
                    </span>
                  ))}
                </div>
              </SectionCard>
            )}
          </div>
        )}

        {/* ── Curriculum / Semesters Tab ── */}
        {activeTab === 'semesters' && cd.semesters?.length > 0 && (
          <div className="space-y-4">
            {cd.semesters.map((sem: Semester, i: number) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <button
                  className="w-full flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors"
                  onClick={() => setExpandedSemester(expandedSemester === i ? null : i)}
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-indigo-600 text-white rounded-xl flex items-center justify-center text-sm font-extrabold flex-shrink-0">
                    {sem.semester}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-bold text-gray-900">{sem.title}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{sem.weeks?.length || 0} weeks · {sem.coreTopics?.length || 0} core topics</p>
                  </div>
                  {sem.coreTopics?.slice(0, 2).map((t, j) => (
                    <span key={j} className="hidden sm:inline-flex text-xs bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full font-medium">{t}</span>
                  ))}
                  {expandedSemester === i
                    ? <ChevronUp size={18} className="text-gray-400 flex-shrink-0" />
                    : <ChevronDown size={18} className="text-gray-400 flex-shrink-0" />}
                </button>

                {expandedSemester === i && (
                  <div className="border-t border-gray-100 px-6 py-5 space-y-6">
                    {/* Core topics */}
                    {sem.coreTopics?.length > 0 && (
                      <div>
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Core Topics</p>
                        <div className="flex flex-wrap gap-2">
                          {sem.coreTopics.map((t, j) => (
                            <span key={j} className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-100 px-3 py-1.5 rounded-xl font-medium">{t}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Weekly schedule */}
                    {sem.weeks?.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Weekly Schedule</p>
                        <div className="space-y-3">
                          {sem.weeks.map((week, j) => (
                            <div key={j} className="bg-white border border-gray-200 rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-gray-300">
                              <div className="flex items-start gap-4">
                                <div className="w-9 h-9 bg-indigo-600 text-white text-sm font-bold rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                                  {week.week}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-[15px] font-semibold text-slate-800 leading-snug">{week.topic}</h4>
                                  {week.description && (
                                    <p className="text-sm text-slate-500 mt-1 leading-relaxed">{week.description}</p>
                                  )}
                                </div>
                              </div>
                              {(week.subtopics?.length > 0 || week.activities?.length > 0 || week.resources?.length > 0) && (
                                <div className="mt-5 space-y-5" style={{ marginLeft: '52px' }}>
                                  {week.subtopics?.length > 0 && (
                                    <div>
                                      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Topics</p>
                                      <ul className="space-y-1.5">
                                        {week.subtopics.map((st, k) => (
                                          <li key={k} className="flex items-start gap-2 text-sm text-slate-600">
                                            <span className="w-1.5 h-1.5 rounded-full bg-slate-300 flex-shrink-0 mt-2" />{st}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                  {week.activities?.length > 0 && (
                                    <div>
                                      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Learning Activities</p>
                                      <div className="grid sm:grid-cols-2 gap-2">
                                        {week.activities.map((act, k) => {
                                          const isLab = /lab/i.test(act);
                                          const type  = isLab ? 'Lab' : 'Lecture';
                                          const body  = act.replace(/^(lecture|lab)[:\s-]*/i, '').trim();
                                          return (
                                            <div key={k} className="bg-slate-50 border-l-4 border-indigo-600 rounded-r-xl px-4 py-3">
                                              <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider mb-0.5">{type}</p>
                                              <p className="text-sm text-slate-700 font-medium leading-snug">{body || act}</p>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  )}
                                  {week.resources?.length > 0 && (
                                    <div>
                                      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Resources</p>
                                      <ul className="space-y-1.5">
                                        {week.resources.map((res, k) => {
                                          const isLink = /http|www|online|coursera|udemy|nptel|youtube/i.test(res);
                                          return (
                                            <li key={k} className="flex items-center gap-2 text-sm text-slate-500">
                                              <span className="text-base leading-none flex-shrink-0">{isLink ? '🔗' : '📘'}</span>
                                              <span>{res}</span>
                                            </li>
                                          );
                                        })}
                                      </ul>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── Outcomes Tab ── */}
        {activeTab === 'outcomes' && cd.learningOutcomes && (
          <div className="grid md:grid-cols-2 gap-4">
            {Object.entries(cd.learningOutcomes).map(([level, outcomes]) => {
              const s = BLOOMS_STYLE[level] || { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-700', dot: 'bg-gray-400' };
              return (
                <div key={level} className={`${s.bg} border ${s.border} rounded-2xl p-5`}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`w-2.5 h-2.5 rounded-full ${s.dot}`} />
                    <h3 className={`font-bold text-sm capitalize ${s.text}`}>{level}</h3>
                    <span className={`ml-auto text-xs font-semibold ${s.text} opacity-60`}>{(outcomes as string[]).length} outcomes</span>
                  </div>
                  <ul className="space-y-2">
                    {(outcomes as string[]).map((o, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                        <CheckCircle size={13} className={`flex-shrink-0 mt-0.5 ${s.text}`} /> {o}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Assessments Tab ── */}
        {activeTab === 'assessments' && cd.assessmentStrategy && (
          <div className="space-y-5">
            {cd.assessmentStrategy.gradingBreakdown && (
              <SectionCard title="Grading Breakdown" icon={<Award size={15} className="text-indigo-600" />} iconBg="bg-indigo-100">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {Object.entries(cd.assessmentStrategy.gradingBreakdown).map(([key, val]) => (
                    <div key={key} className="text-center p-4 bg-gradient-to-b from-primary-50 to-indigo-50 border border-primary-100 rounded-xl">
                      <div className="text-2xl font-extrabold text-primary-600">{val}%</div>
                      <div className="text-xs text-gray-500 capitalize mt-1">{key}</div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}

            {[
              { label: 'Formative Assessments', data: cd.assessmentStrategy.formative, iconBg: 'bg-green-100', icon: <ClipboardList size={15} className="text-green-600" /> },
              { label: 'Summative Assessments', data: cd.assessmentStrategy.summative, iconBg: 'bg-orange-100', icon: <ClipboardList size={15} className="text-orange-600" /> },
            ].map(({ label, data, iconBg, icon }) => data?.length > 0 && (
              <SectionCard key={label} title={label} icon={icon} iconBg={iconBg}>
                <div className="space-y-3">
                  {data.map((a: any, i: number) => (
                    <div key={i} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <span className="text-xs font-bold bg-primary-100 text-primary-700 px-2.5 py-1 rounded-lg flex-shrink-0 mt-0.5">{a.type}</span>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm">{a.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{a.description}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-lg font-extrabold text-primary-600">{a.weight}%</p>
                        <p className="text-[10px] text-gray-400">weight</p>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            ))}
          </div>
        )}

        {/* ── Projects Tab ── */}
        {activeTab === 'projects' && cd.projects && (
          <div className="space-y-6">
            {(['mini', 'major', 'capstone'] as const).map(type => cd.projects[type]?.length > 0 && (
              <SectionCard
                key={type}
                title={`${type.charAt(0).toUpperCase() + type.slice(1)} Projects`}
                icon={<FolderOpen size={15} className="text-primary-600" />}
              >
                <div className="grid md:grid-cols-2 gap-4">
                  {cd.projects[type].map((p: ProjectItem, i: number) => (
                    <div key={i} className="border border-gray-200 rounded-xl p-5 hover:border-gray-300 hover:shadow-sm transition-all">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="font-bold text-gray-900 text-sm leading-snug">{p.title}</p>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 capitalize ${DIFFICULTY_STYLE[p.difficulty] || 'bg-gray-100 text-gray-600'}`}>
                          {p.difficulty}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed mb-3">{p.description}</p>
                      {p.tools?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {p.tools.map((t, j) => (
                            <span key={j} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-lg">{t}</span>
                          ))}
                        </div>
                      )}
                      {p.duration && (
                        <div className="flex items-center gap-1.5 mt-3 text-xs text-gray-400">
                          <Clock size={11} /> {p.duration}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </SectionCard>
            ))}
          </div>
        )}

        {/* ── Industry Tab ── */}
        {activeTab === 'industry' && (
          <div className="space-y-5">
            {cd.industryMapping?.roles?.length > 0 && (
              <SectionCard title="Career Role Alignment" icon={<TrendingUp size={15} className="text-indigo-600" />} iconBg="bg-indigo-100">
                <div className="space-y-3">
                  {cd.industryMapping.roles.map((role: any, i: number) => (
                    <div key={i} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <BarChart3 size={16} className="text-indigo-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm">{role.title}</p>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {role.coveredSkills?.slice(0, 4).map((s: string, j: number) => (
                            <span key={j} className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-lg">{s}</span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-2xl font-extrabold text-indigo-600">{role.relevanceScore}%</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">relevance</div>
                        <div className="w-16 h-1.5 bg-gray-200 rounded-full mt-1.5 overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${role.relevanceScore}%` }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}

            {cd.industryMapping?.industryTrends?.length > 0 && (
              <SectionCard title="Industry Trends" icon={<TrendingUp size={15} className="text-green-600" />} iconBg="bg-green-100">
                <ul className="space-y-2">
                  {cd.industryMapping.industryTrends.map((t: string, i: number) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                      <span className="text-green-500 font-bold flex-shrink-0 mt-0.5">↗</span> {t}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            )}

            {cd.industryMapping?.salaryInsights?.length > 0 && (
              <SectionCard title="Salary Insights" icon={<Award size={15} className="text-purple-600" />} iconBg="bg-purple-100">
                <div className="grid md:grid-cols-2 gap-3">
                  {cd.industryMapping.salaryInsights.map((s: any, i: number) => (
                    <div key={i} className="border border-gray-200 rounded-xl p-4">
                      <p className="font-bold text-gray-900 text-sm mb-3">{s.role}</p>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        {[
                          { label: 'Entry', val: s.entryLevel },
                          { label: 'Mid', val: s.midLevel },
                          { label: 'Senior', val: s.seniorLevel },
                        ].map(lvl => (
                          <div key={lvl.label} className="bg-gray-50 rounded-lg p-2">
                            <p className="text-[10px] text-gray-400 font-medium">{lvl.label}</p>
                            <p className="text-xs font-bold text-gray-800 mt-0.5">{lvl.val}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}

            {cd.careerPaths?.length > 0 && (
              <SectionCard title="Career Paths" icon={<Users size={15} className="text-orange-600" />} iconBg="bg-orange-100">
                <div className="grid md:grid-cols-2 gap-4">
                  {cd.careerPaths.map((cp: any, i: number) => (
                    <div key={i} className="border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-colors">
                      <p className="font-bold text-gray-900">{cp.role}</p>
                      <span className="inline-block text-xs text-primary-600 font-semibold bg-primary-50 px-2 py-0.5 rounded-lg mt-1">{cp.timeframe}</span>
                      <p className="text-xs text-gray-500 mt-2 leading-relaxed">{cp.description}</p>
                      {cp.progression?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {cp.progression.map((step: string, j: number) => (
                            <span key={j} className="flex items-center gap-1 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-lg">
                              <ChevronRight size={10} /> {step}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}
          </div>
        )}
      </div>

      {/* Delete Modal */}
      <Modal isOpen={deleteModal} onClose={() => setDeleteModal(false)} title="Delete Curriculum" size="sm">
        <p className="text-gray-500 text-sm mb-5">Are you sure you want to delete "{curriculum.courseName}"? This action cannot be undone.</p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setDeleteModal(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
};

export default CurriculumViewPage;
