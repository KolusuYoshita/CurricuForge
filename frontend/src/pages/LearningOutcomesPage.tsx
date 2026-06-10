import React, { useState } from 'react';
import { Target, Zap, CheckCircle, FileText } from 'lucide-react';
import { generatorService } from '../services';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';

const BLOOMS: Record<string, { bg: string; border: string; text: string; dot: string; desc: string }> = {
  remember:   { bg: 'bg-blue-50',   border: 'border-blue-200',   text: 'text-blue-700',   dot: 'bg-blue-500',   desc: 'Recall facts & concepts' },
  understand: { bg: 'bg-cyan-50',   border: 'border-cyan-200',   text: 'text-cyan-700',   dot: 'bg-cyan-500',   desc: 'Explain ideas or concepts' },
  apply:      { bg: 'bg-green-50',  border: 'border-green-200',  text: 'text-green-700',  dot: 'bg-green-500',  desc: 'Use in new situations' },
  analyze:    { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700', dot: 'bg-yellow-500', desc: 'Draw connections' },
  evaluate:   { bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700', dot: 'bg-orange-500', desc: 'Justify decisions' },
  create:     { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', dot: 'bg-purple-500', desc: 'Produce new work' },
};

const LearningOutcomesPage: React.FC = () => {
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [outcomes, setOutcomes] = useState<Record<string, string[]> | null>(null);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!context.trim()) { toast.error('Please enter a context'); return; }
    setLoading(true); setError('');
    try {
      const { data } = await generatorService.generateOutcomes(context);
      setOutcomes(data.outcome?.outcomes as Record<string, string[]>);
      toast.success('Learning outcomes generated!');
    } catch (err) {
      const e = err as AxiosError<{ message: string }>;
      setError(e.response?.data?.message || 'Generation failed');
    } finally { setLoading(false); }
  };

  const totalOutcomes = outcomes ? Object.values(outcomes).flat().length : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-700 via-primary-600 to-indigo-700 px-6 pt-8 pb-16">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <Target size={20} className="text-white" />
            </div>
            <div>
              <p className="text-primary-200 text-xs font-semibold uppercase tracking-widest">AI Generator</p>
              <h1 className="text-2xl font-extrabold text-white leading-tight">Learning Outcomes Generator</h1>
            </div>
            {outcomes && (
              <div className="ml-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 text-white text-sm font-semibold">
                <CheckCircle size={14} /> {totalOutcomes} outcomes
              </div>
            )}
          </div>
          <p className="text-primary-200 text-sm mt-2" style={{ marginLeft: '52px' }}>Generate measurable learning outcomes using Bloom's Taxonomy.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 -mt-8 pb-16 space-y-5">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-center gap-2">
            {error} <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-600">✕</button>
          </div>
        )}

        {/* Input card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50/60">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <FileText size={15} className="text-primary-600" />
            </div>
            <h3 className="font-bold text-gray-900 text-sm">Course / Topic Context</h3>
          </div>
          <div className="px-6 py-5">
            <textarea
              className="input min-h-[100px] resize-none"
              placeholder="e.g., Python Programming for Data Science – intermediate level, 3 months course for engineering students..."
              value={context}
              onChange={e => setContext(e.target.value)}
            />
            <div className="flex justify-end mt-4">
              <button onClick={handleGenerate} disabled={loading}
                className="flex items-center gap-2 px-7 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 text-white font-semibold text-sm hover:from-primary-700 hover:to-indigo-700 transition-all shadow-md disabled:opacity-60">
                {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating…</> : <><Zap size={15} /> Generate Outcomes</>}
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        {outcomes && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-2 gap-4">
              {['remember','understand','apply','analyze','evaluate','create'].map(level => {
                const s = BLOOMS[level];
                const items = (outcomes[level] as string[]) || [];
                if (!items.length) return null;
                return (
                  <div key={level} className={`${s.bg} border ${s.border} rounded-2xl p-5`}>
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`w-2.5 h-2.5 rounded-full ${s.dot}`} />
                      <h3 className={`font-bold text-sm capitalize ${s.text}`}>{level}</h3>
                      <span className={`text-xs font-medium ml-1 opacity-60 ${s.text}`}>{s.desc}</span>
                      <span className={`ml-auto text-xs font-bold ${s.text} opacity-70`}>{items.length}</span>
                    </div>
                    <ul className="space-y-2">
                      {items.map((o, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                          <CheckCircle size={13} className={`flex-shrink-0 mt-0.5 ${s.text}`} /> {o}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            {(outcomes as any).mappedCompetencies?.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50/60">
                  <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Target size={15} className="text-indigo-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 text-sm">Mapped Competencies</h3>
                </div>
                <div className="px-6 py-5 flex flex-wrap gap-2">
                  {(outcomes as any).mappedCompetencies.map((c: string, i: number) => (
                    <span key={i} className="text-xs text-slate-600 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl font-medium">{c}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {!outcomes && !loading && (
          <div className="bg-white rounded-2xl border border-gray-200 text-center py-14">
            <Target size={36} className="mx-auto mb-3 text-gray-300" />
            <p className="text-gray-400 font-semibold">No outcomes generated yet</p>
            <p className="text-sm text-gray-300 mt-1">Enter a course context above and click Generate.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LearningOutcomesPage;
