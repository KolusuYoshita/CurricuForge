import React, { useState } from 'react';
import { FolderOpen, Zap, Clock, FileText } from 'lucide-react';
import { generatorService } from '../services';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { ProjectItem } from '../types';

const DIFFICULTY_STYLE: Record<string, string> = {
  easy:   'bg-green-100 text-green-700',
  medium: 'bg-yellow-100 text-yellow-700',
  hard:   'bg-red-100 text-red-700',
};

const TABS = [
  { id: 'mini' as const,     label: 'Mini Projects',     icon: '💡' },
  { id: 'major' as const,    label: 'Major Projects',    icon: '🚀' },
  { id: 'capstone' as const, label: 'Capstone Projects', icon: '🏆' },
];

const ProjectGeneratorPage: React.FC = () => {
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Record<string, ProjectItem[]> | null>(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'mini' | 'major' | 'capstone'>('mini');

  const handleGenerate = async () => {
    if (!context.trim()) { toast.error('Please enter a context'); return; }
    setLoading(true); setError('');
    try {
      const res = await generatorService.generateProjects(context);
      setData(res.data.project?.projectData as Record<string, ProjectItem[]>);
      toast.success('Projects generated!');
    } catch (err) {
      const e = err as AxiosError<{ message: string }>;
      setError(e.response?.data?.message || 'Generation failed');
    } finally { setLoading(false); }
  };

  const activeProjects = data?.[activeTab] || [];
  const totalCount = data ? (data.mini?.length || 0) + (data.major?.length || 0) + (data.capstone?.length || 0) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-700 via-primary-600 to-indigo-700 px-6 pt-8 pb-16">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <FolderOpen size={20} className="text-white" />
            </div>
            <div>
              <p className="text-primary-200 text-xs font-semibold uppercase tracking-widest">AI Generator</p>
              <h1 className="text-2xl font-extrabold text-white leading-tight">Project Recommendation Engine</h1>
            </div>
            {data && (
              <div className="ml-auto px-4 py-2 rounded-xl bg-white/15 text-white text-sm font-semibold">
                {totalCount} projects
              </div>
            )}
          </div>
          <p className="text-primary-200 text-sm mt-2" style={{ marginLeft: '52px' }}>Generate mini, major, and capstone project recommendations.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 -mt-8 pb-16 space-y-5">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-center gap-2">
            {error} <button onClick={() => setError('')} className="ml-auto text-red-400">✕</button>
          </div>
        )}

        {/* Input */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50/60">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <FileText size={15} className="text-primary-600" />
            </div>
            <h3 className="font-bold text-gray-900 text-sm">Course / Topic Context</h3>
          </div>
          <div className="px-6 py-5">
            <textarea className="input min-h-[100px] resize-none"
              placeholder="e.g., Full Stack Web Development using MERN – advanced level, 6-month bootcamp..."
              value={context} onChange={e => setContext(e.target.value)} />
            <div className="flex justify-end mt-4">
              <button onClick={handleGenerate} disabled={loading}
                className="flex items-center gap-2 px-7 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 text-white font-semibold text-sm hover:from-primary-700 hover:to-indigo-700 transition-all shadow-md disabled:opacity-60">
                {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Generating…</> : <><Zap size={15} /> Generate Projects</>}
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        {data && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {/* Tab bar */}
            <div className="flex border-b border-gray-100">
              {TABS.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-semibold border-b-2 transition-all flex-shrink-0 ${
                    activeTab === tab.id ? 'border-primary-500 text-primary-600 bg-primary-50/40' : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                  }`}>
                  <span>{tab.icon}</span> {tab.label}
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${activeTab === tab.id ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-500'}`}>
                    {data[tab.id]?.length || 0}
                  </span>
                </button>
              ))}
            </div>

            <div className="p-6">
              {activeProjects.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-400 text-sm">No {activeTab} projects generated.</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {activeProjects.map((p, i) => (
                    <div key={i} className="border border-gray-200 rounded-xl p-5 hover:-translate-y-0.5 hover:shadow-md hover:border-gray-300 transition-all duration-200">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="font-bold text-gray-900 text-sm leading-snug">{p.title}</p>
                        {p.difficulty && (
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 capitalize ${DIFFICULTY_STYLE[p.difficulty] || 'bg-gray-100 text-gray-600'}`}>
                            {p.difficulty}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-500 leading-relaxed mb-3">{p.description}</p>
                      {p.tools?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {p.tools.map((t, j) => (
                            <span key={j} className="text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded-lg">{t}</span>
                          ))}
                        </div>
                      )}
                      {p.duration && (
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-auto">
                          <Clock size={11} /> {p.duration}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {!data && !loading && (
          <div className="bg-white rounded-2xl border border-gray-200 text-center py-14">
            <FolderOpen size={36} className="mx-auto mb-3 text-gray-300" />
            <p className="text-gray-400 font-semibold">No projects generated yet</p>
            <p className="text-sm text-gray-300 mt-1">Enter a course context above and click Generate.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectGeneratorPage;
