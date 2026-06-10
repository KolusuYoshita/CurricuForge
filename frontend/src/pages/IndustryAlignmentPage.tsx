import React, { useState } from 'react';
import { BarChart3, Zap, TrendingUp, Award, FileText } from 'lucide-react';
import { generatorService } from '../services';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';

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

const IndustryAlignmentPage: React.FC = () => {
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!context.trim()) { toast.error('Please enter a context'); return; }
    setLoading(true); setError('');
    try {
      const res = await generatorService.generateIndustryAlignment(context);
      setData(res.data.data as Record<string, unknown>);
      toast.success('Industry alignment analysis complete!');
    } catch (err) {
      const e = err as AxiosError<{ message: string }>;
      setError(e.response?.data?.message || 'Generation failed');
    } finally { setLoading(false); }
  };

  const radarData = data ? (data as any).roles?.slice(0, 6).map((r: any) => ({
    role: r.title?.split(' ').slice(-1)[0] || r.title,
    score: r.relevanceScore || 0,
  })) : [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-700 via-primary-600 to-indigo-700 px-6 pt-8 pb-16">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <BarChart3 size={20} className="text-white" />
            </div>
            <div>
              <p className="text-primary-200 text-xs font-semibold uppercase tracking-widest">AI Analyzer</p>
              <h1 className="text-2xl font-extrabold text-white leading-tight">Industry Alignment Analyzer</h1>
            </div>
          </div>
          <p className="text-primary-200 text-sm mt-2" style={{ marginLeft: '52px' }}>Map your curriculum to industry roles, trends, and career roadmaps.</p>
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
            <h3 className="font-bold text-gray-900 text-sm">Curriculum / Course Context</h3>
          </div>
          <div className="px-6 py-5">
            <textarea className="input min-h-[100px] resize-none"
              placeholder="e.g., Machine Learning Engineering course covering Python, TensorFlow, MLOps – advanced level..."
              value={context} onChange={e => setContext(e.target.value)} />
            <div className="flex justify-end mt-4">
              <button onClick={handleGenerate} disabled={loading}
                className="flex items-center gap-2 px-7 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 text-white font-semibold text-sm hover:from-primary-700 hover:to-indigo-700 transition-all shadow-md disabled:opacity-60">
                {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Analyzing…</> : <><Zap size={15} /> Analyze Alignment</>}
              </button>
            </div>
          </div>
        </div>

        {data && (
          <div className="space-y-5">
            {/* Radar */}
            {radarData.length > 0 && (
              <SectionCard title="Role Relevance Overview" icon={<BarChart3 size={15} className="text-indigo-600" />}>
                <ResponsiveContainer width="100%" height={260}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="role" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Radar dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </SectionCard>
            )}

            {/* Career roles */}
            {(data as any).roles?.length > 0 && (
              <SectionCard title="Career Role Mapping" icon={<TrendingUp size={15} className="text-indigo-600" />}>
                <div className="space-y-3">
                  {(data as any).roles.map((role: any, i: number) => (
                    <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <BarChart3 size={16} className="text-indigo-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm">{role.title}</p>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {role.coveredSkills?.slice(0, 4).map((s: string, j: number) => (
                            <span key={j} className="text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded-lg">{s}</span>
                          ))}
                          {role.gapSkills?.slice(0, 2).map((s: string, j: number) => (
                            <span key={j} className="text-xs text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded-lg">{s} ↑</span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-2xl font-extrabold text-indigo-600">{role.relevanceScore}%</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">match</div>
                        <div className="w-16 h-1.5 bg-gray-200 rounded-full mt-1.5 overflow-hidden">
                          <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${role.relevanceScore}%` }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}

            {/* Salary */}
            {(data as any).salaryInsights?.length > 0 && (
              <SectionCard title="Salary Insights" icon={<Award size={15} className="text-purple-600" />} iconBg="bg-purple-100">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100">
                        {['Role','Entry Level','Mid Level','Senior Level'].map(h => (
                          <th key={h} className="text-left py-2 px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(data as any).salaryInsights.map((s: any, i: number) => (
                        <tr key={i} className="border-b border-gray-50 hover:bg-slate-50 transition-colors">
                          <td className="py-3 px-3 font-semibold text-gray-900">{s.role}</td>
                          <td className="py-3 px-3 text-slate-500">{s.entryLevel}</td>
                          <td className="py-3 px-3 text-slate-500">{s.midLevel}</td>
                          <td className="py-3 px-3 font-semibold text-indigo-600">{s.seniorLevel}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>
            )}

            {/* Career roadmap */}
            {(data as any).careerRoadmap?.length > 0 && (
              <SectionCard title="Career Roadmap" icon={<TrendingUp size={15} className="text-green-600" />} iconBg="bg-green-100">
                <div className="space-y-4">
                  {(data as any).careerRoadmap.map((phase: any, i: number) => (
                    <div key={i} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">{i+1}</div>
                        {i < (data as any).careerRoadmap.length - 1 && <div className="w-0.5 flex-1 bg-indigo-100 mt-1" />}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <p className="font-bold text-gray-900 text-sm">{phase.phase}</p>
                          <span className="text-xs text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-lg font-semibold">{phase.duration}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {phase.skills?.map((s: string, j: number) => (
                            <span key={j} className="text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded-lg">{s}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}

            {/* Trends */}
            {(data as any).industryTrends?.length > 0 && (
              <SectionCard title="Industry Trends" icon={<TrendingUp size={15} className="text-green-600" />} iconBg="bg-green-100">
                <div className="grid md:grid-cols-2 gap-2">
                  {(data as any).industryTrends.map((t: string, i: number) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-green-500 font-bold flex-shrink-0 mt-0.5">↗</span>
                      <span className="text-sm text-slate-700">{t}</span>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}

            {/* Certifications */}
            {(data as any).certifications?.length > 0 && (
              <SectionCard title="Recommended Certifications" icon={<Award size={15} className="text-yellow-600" />} iconBg="bg-yellow-100">
                <div className="grid md:grid-cols-2 gap-3">
                  {(data as any).certifications.map((cert: any, i: number) => (
                    <div key={i} className="flex items-start gap-3 p-4 border border-gray-200 rounded-xl hover:border-gray-300 transition-colors">
                      <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Award size={14} className="text-yellow-600" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 text-sm">{cert.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{cert.provider}</p>
                        <p className="text-xs text-indigo-600 mt-1 font-medium">{cert.relevance}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}
          </div>
        )}

        {!data && !loading && (
          <div className="bg-white rounded-2xl border border-gray-200 text-center py-14">
            <BarChart3 size={36} className="mx-auto mb-3 text-gray-300" />
            <p className="text-gray-400 font-semibold">No analysis yet</p>
            <p className="text-sm text-gray-300 mt-1">Enter your curriculum context above to begin.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default IndustryAlignmentPage;
