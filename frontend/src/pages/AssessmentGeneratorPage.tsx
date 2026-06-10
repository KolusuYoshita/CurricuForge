import React, { useState } from 'react';
import { ClipboardList, Zap, ChevronDown, ChevronUp, Download, CheckCircle, Trash2, FileText, Settings } from 'lucide-react';
import { assessmentService } from '../services';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';

type ComponentType = 'mcq' | 'assignment' | 'lab' | 'midterm' | 'final';

const COMPONENTS = [
  { type: 'mcq' as const,        label: 'MCQ',          desc: 'Multiple choice questions',  icon: '🎯' },
  { type: 'assignment' as const, label: 'Assignment',   desc: 'Written assignments',         icon: '📝' },
  { type: 'lab' as const,        label: 'Lab Task',     desc: 'Hands-on lab exercises',      icon: '🔬' },
  { type: 'midterm' as const,    label: 'Mid-Term',     desc: 'Mid-semester exam',           icon: '📋' },
  { type: 'final' as const,      label: 'Final Exam',   desc: 'End-of-course examination',   icon: '🏆' },
];

interface GeneratedItem { id: string; type: ComponentType; label: string; data: any; generatedAt: string; }

const downloadText = (content: string, filename: string) => {
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
};

const formatItemAsText = (item: GeneratedItem, context: string): string => {
  let text = `CurricuForge — ${item.label}\nCourse: ${context}\nGenerated: ${item.generatedAt}\n${'='.repeat(60)}\n\n`;
  const d = item.data;
  if (item.type === 'mcq' && d.mcqs) {
    d.mcqs.forEach((q: any, i: number) => {
      text += `Q${i + 1}. ${q.question}\n`;
      q.options?.forEach((o: string, j: number) => { text += `  ${['A','B','C','D'][j]}. ${o}${o === q.answer ? ' ✓' : ''}\n`; });
      if (q.explanation) text += `  Explanation: ${q.explanation}\n`;
      text += '\n';
    });
  }
  if (item.type === 'assignment' && d.assignments) {
    d.assignments.forEach((a: any, i: number) => {
      text += `Assignment ${i + 1}: ${a.title} (Due: Week ${a.dueWeek})\n${a.description}\n\n`;
    });
  }
  if (item.type === 'lab' && d.labTasks) {
    d.labTasks.forEach((l: any, i: number) => {
      text += `Lab ${i + 1}: ${l.title}\n${l.description}\n`;
      if (l.tools?.length) text += `Tools: ${l.tools.join(', ')}\n`;
      text += '\n';
    });
  }
  if ((item.type === 'midterm' || item.type === 'final') && (d.midterm || d.final)) {
    const exam = d.midterm || d.final;
    text += `Duration: ${exam.duration}\n\n`;
    exam.sections?.forEach((s: any) => {
      text += `${s.type} — ${s.marks} marks\n`;
      s.questions?.forEach((q: string) => { text += `  • ${q}\n`; });
      text += '\n';
    });
  }
  return text;
};

const SectionCard: React.FC<{ title: string; icon: React.ReactNode; iconBg?: string; children: React.ReactNode }> =
  ({ title, icon, iconBg = 'bg-indigo-100', children }) => (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50/60">
        <div className={`w-8 h-8 ${iconBg} rounded-lg flex items-center justify-center flex-shrink-0`}>{icon}</div>
        <h3 className="font-bold text-gray-900 text-sm">{title}</h3>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );

const ResultCard = ({ item, context, onDelete }: { item: GeneratedItem; context: string; onDelete: () => void }) => {
  const [expanded, setExpanded] = useState(true);
  const d = item.data;
  const comp = COMPONENTS.find(c => c.type === item.type)!;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50/60">
        <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0 text-base">{comp.icon}</div>
        <div className="flex-1">
          <p className="font-bold text-gray-900 text-sm">{item.label}</p>
          <p className="text-xs text-gray-400">{item.generatedAt}</p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => { downloadText(formatItemAsText(item, context), `${item.type}_${Date.now()}.txt`); toast.success('Downloaded!'); }}
            className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
            <Download size={14} />
          </button>
          <button onClick={onDelete} className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
            <Trash2 size={14} />
          </button>
          <button onClick={() => setExpanded(!expanded)} className="p-2 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors">
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-6 py-5 space-y-3">
          {/* MCQs */}
          {item.type === 'mcq' && d.mcqs?.map((q: any, i: number) => (
            <div key={i} className="border border-gray-100 rounded-xl p-4">
              <p className="font-semibold text-gray-900 text-sm mb-3">Q{i + 1}. {q.question}</p>
              <div className="space-y-1.5">
                {q.options?.map((opt: string, j: number) => (
                  <div key={j} className={`flex items-center gap-2.5 text-sm px-3 py-2 rounded-lg ${opt === q.answer ? 'bg-green-50 text-green-800 font-medium border border-green-200' : 'text-gray-600 bg-gray-50'}`}>
                    <span className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold flex-shrink-0">{['A','B','C','D'][j]}</span>
                    {opt}
                  </div>
                ))}
              </div>
              {q.explanation && <p className="text-xs text-slate-500 mt-3 bg-slate-50 border-l-4 border-indigo-600 px-3 py-2 rounded-r-lg">💡 {q.explanation}</p>}
            </div>
          ))}

          {/* Assignments */}
          {item.type === 'assignment' && d.assignments?.map((a: any, i: number) => (
            <div key={i} className="border border-gray-100 rounded-xl p-4">
              <div className="flex items-start justify-between gap-3 mb-2">
                <p className="font-bold text-gray-900 text-sm">{a.title}</p>
                <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg flex-shrink-0">Week {a.dueWeek}</span>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed mb-2">{a.description}</p>
              {a.objectives?.length > 0 && (
                <ul className="space-y-1 mt-2">
                  {a.objectives.map((o: string, j: number) => (
                    <li key={j} className="flex items-start gap-2 text-xs text-slate-500">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300 flex-shrink-0 mt-1.5" /> {o}
                    </li>
                  ))}
                </ul>
              )}
              {a.rubric && <p className="text-xs text-slate-500 mt-3 bg-slate-50 border-l-4 border-indigo-600 px-3 py-2 rounded-r-lg">{a.rubric}</p>}
            </div>
          ))}

          {/* Labs */}
          {item.type === 'lab' && d.labTasks?.map((lab: any, i: number) => (
            <div key={i} className="border border-gray-100 rounded-xl p-4">
              <p className="font-bold text-gray-900 text-sm mb-1">{lab.title}</p>
              <p className="text-sm text-gray-600 leading-relaxed mb-3">{lab.description}</p>
              {lab.tools?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {lab.tools.map((t: string, j: number) => (
                    <span key={j} className="text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded-lg">{t}</span>
                  ))}
                </div>
              )}
              {lab.steps?.length > 0 && (
                <ol className="space-y-1.5">
                  {lab.steps.map((s: string, j: number) => (
                    <li key={j} className="flex gap-2.5 text-sm text-slate-600">
                      <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">{j+1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
              )}
              {lab.expectedOutput && <p className="text-xs text-slate-500 mt-3 bg-slate-50 border-l-4 border-green-500 px-3 py-2 rounded-r-lg">Expected: {lab.expectedOutput}</p>}
            </div>
          ))}

          {/* Exam */}
          {(item.type === 'midterm' || item.type === 'final') && (() => {
            const exam = d.midterm || d.final;
            return exam ? (
              <>
                <p className="text-sm text-slate-500">Duration: <strong className="text-slate-800">{exam.duration}</strong></p>
                {exam.sections?.map((s: any, i: number) => (
                  <div key={i} className="bg-slate-50 border-l-4 border-indigo-600 rounded-r-xl px-4 py-3">
                    <p className="font-bold text-slate-800 text-sm mb-2">{s.type} — <span className="text-indigo-600">{s.marks} marks</span></p>
                    {s.questions?.map((q: string, j: number) => (
                      <p key={j} className="text-xs text-slate-500 mt-1 flex gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300 flex-shrink-0 mt-1.5" />{q}
                      </p>
                    ))}
                  </div>
                ))}
              </>
            ) : null;
          })()}
        </div>
      )}
    </div>
  );
};

const AssessmentGeneratorPage: React.FC = () => {
  const [context, setContext] = useState('');
  const [selectedType, setSelectedType] = useState<ComponentType>('mcq');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generated, setGenerated] = useState<GeneratedItem[]>([]);
  const [mcqCount, setMcqCount] = useState(10);
  const [difficulty, setDifficulty] = useState('medium');
  const [assignmentCount, setAssignmentCount] = useState(2);
  const [labCount, setLabCount] = useState(2);
  const [midtermDuration, setMidtermDuration] = useState('2 hours');
  const [finalDuration, setFinalDuration] = useState('3 hours');

  const buildOptions = (type: ComponentType) => ({
    includeMCQ: type === 'mcq', mcqCount, difficulty,
    includeAssignments: type === 'assignment', assignmentCount,
    includeLabs: type === 'lab', labCount,
    includeMidterm: type === 'midterm', midtermDuration,
    includeFinal: type === 'final', finalDuration,
  });

  const handleGenerate = async () => {
    if (!context.trim()) { toast.error('Please enter course/topic context first'); return; }
    setLoading(true); setError('');
    try {
      const res = await assessmentService.generate(context, buildOptions(selectedType) as any);
      const data = res.data.assessment?.assessmentData as any;
      const comp = COMPONENTS.find(c => c.type === selectedType)!;
      setGenerated(prev => [{ id: `${selectedType}-${Date.now()}`, type: selectedType, label: comp.label, data, generatedAt: new Date().toLocaleTimeString() }, ...prev]);
      toast.success(`${comp.label} generated!`);
    } catch (err) {
      const e = err as AxiosError<{ message: string }>;
      setError(e.response?.data?.message || 'Generation failed');
    } finally { setLoading(false); }
  };

  const downloadAll = () => {
    if (!generated.length) return;
    downloadText(generated.map(item => formatItemAsText(item, context)).join('\n' + '='.repeat(60) + '\n\n'), `assessment_plan_${Date.now()}.txt`);
    toast.success('All assessments downloaded!');
  };

  const comp = COMPONENTS.find(c => c.type === selectedType)!;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-violet-700 via-indigo-600 to-blue-700 px-6 pt-8 pb-16">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <ClipboardList size={20} className="text-white" />
            </div>
            <div>
              <p className="text-indigo-200 text-xs font-semibold uppercase tracking-widest">AI Generator</p>
              <h1 className="text-2xl font-extrabold text-white leading-tight">Assessment Generator</h1>
            </div>
            {generated.length > 0 && (
              <button onClick={downloadAll} className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition-all">
                <Download size={14} /> Download All ({generated.length})
              </button>
            )}
          </div>
          <p className="text-indigo-200 text-sm mt-1 ml-13" style={{ marginLeft: '52px' }}>Generate assessments one component at a time.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 -mt-8 pb-16 space-y-5">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-center gap-2">
            {error} <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-600">✕</button>
          </div>
        )}

        {/* Context */}
        <SectionCard title="Step 1 — Course / Topic Context" icon={<FileText size={15} className="text-indigo-600" />}>
          <textarea
            className="input min-h-[88px] resize-none"
            placeholder="e.g., Data Structures and Algorithms – intermediate level, semester 2 CS course..."
            value={context}
            onChange={e => setContext(e.target.value)}
          />
        </SectionCard>

        {/* Type selector + config */}
        <SectionCard title="Step 2 — Select & Configure" icon={<Settings size={15} className="text-indigo-600" />}>
          <div className="grid grid-cols-5 gap-2 mb-6">
            {COMPONENTS.map(c => (
              <button key={c.type} onClick={() => setSelectedType(c.type)}
                className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 text-center transition-all ${selectedType === c.type ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <span className="text-xl">{c.icon}</span>
                <span className={`text-xs font-bold ${selectedType === c.type ? 'text-indigo-700' : 'text-gray-600'}`}>{c.label}</span>
                <span className="text-[10px] text-gray-400 hidden sm:block">{c.desc}</span>
              </button>
            ))}
          </div>

          {/* Per-type config */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-5">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Configure: {comp.label}</p>
            <div className="grid grid-cols-2 gap-4">
              {selectedType === 'mcq' && (<>
                <div><label className="label">Questions</label>
                  <select className="input" value={mcqCount} onChange={e => setMcqCount(+e.target.value)}>
                    {[5,10,15,20,25,30].map(n => <option key={n} value={n}>{n} questions</option>)}
                  </select></div>
                <div><label className="label">Difficulty</label>
                  <select className="input" value={difficulty} onChange={e => setDifficulty(e.target.value)}>
                    {['easy','medium','hard','mixed'].map(d => <option key={d} value={d} className="capitalize">{d}</option>)}
                  </select></div>
              </>)}
              {selectedType === 'assignment' && (
                <div><label className="label">Assignments</label>
                  <select className="input" value={assignmentCount} onChange={e => setAssignmentCount(+e.target.value)}>
                    {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n}</option>)}
                  </select></div>
              )}
              {selectedType === 'lab' && (
                <div><label className="label">Lab Tasks</label>
                  <select className="input" value={labCount} onChange={e => setLabCount(+e.target.value)}>
                    {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                  </select></div>
              )}
              {selectedType === 'midterm' && (
                <div><label className="label">Duration</label>
                  <select className="input" value={midtermDuration} onChange={e => setMidtermDuration(e.target.value)}>
                    {['1 hour','1.5 hours','2 hours','2.5 hours','3 hours'].map(d => <option key={d}>{d}</option>)}
                  </select></div>
              )}
              {selectedType === 'final' && (
                <div><label className="label">Duration</label>
                  <select className="input" value={finalDuration} onChange={e => setFinalDuration(e.target.value)}>
                    {['2 hours','2.5 hours','3 hours','3.5 hours'].map(d => <option key={d}>{d}</option>)}
                  </select></div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button onClick={handleGenerate} disabled={loading}
              className="flex items-center gap-2 px-7 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold text-sm hover:from-indigo-700 hover:to-violet-700 transition-all shadow-md disabled:opacity-60">
              {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating…</> : <><Zap size={15} /> Generate {comp.label}</>}
            </button>
          </div>
        </SectionCard>

        {/* Results */}
        {generated.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-indigo-600" />
                <span className="font-bold text-gray-900 text-sm">Generated Components</span>
                <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">{generated.length}</span>
              </div>
              <button onClick={() => { setGenerated([]); toast.success('Cleared'); }} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
                <Trash2 size={11} /> Clear all
              </button>
            </div>
            <div className="space-y-4">
              {generated.map(item => (
                <ResultCard key={item.id} item={item} context={context} onDelete={() => setGenerated(prev => prev.filter(i => i.id !== item.id))} />
              ))}
            </div>
          </div>
        )}

        {generated.length === 0 && !loading && (
          <div className="bg-white rounded-2xl border border-gray-200 text-center py-14">
            <ClipboardList size={36} className="mx-auto mb-3 text-gray-300" />
            <p className="text-gray-400 font-semibold">No components generated yet</p>
            <p className="text-sm text-gray-300 mt-1">Select a type above and click Generate.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssessmentGeneratorPage;
