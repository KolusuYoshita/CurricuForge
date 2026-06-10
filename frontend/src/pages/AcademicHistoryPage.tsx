import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Plus, Trash2, ChevronRight, BookOpen, Calendar, Award, Search } from 'lucide-react';
import { academicService } from '../services';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

const DEGREE_COLORS: Record<string, string> = {
  'B.Tech': 'from-blue-500 to-indigo-600',
  'B.E': 'from-blue-500 to-indigo-600',
  'B.Sc': 'from-cyan-500 to-blue-600',
  'BCA': 'from-violet-500 to-purple-600',
  'BBA': 'from-amber-500 to-orange-600',
  'MBA': 'from-orange-500 to-red-600',
  'M.Tech': 'from-emerald-500 to-teal-600',
  'MCA': 'from-purple-500 to-violet-600',
  'M.Sc': 'from-teal-500 to-cyan-600',
  'PhD': 'from-rose-500 to-pink-600',
};

const getDegreeColor = (degree: string) =>
  DEGREE_COLORS[degree] || 'from-primary-500 to-indigo-600';

const getProgramTypeShort = (programType: string) => {
  if (programType?.includes('Undergraduate')) return 'UG';
  if (programType?.includes('Postgraduate')) return 'PG';
  if (programType?.includes('PhD')) return 'PhD';
  if (programType?.includes('Diploma')) return 'Dip';
  if (programType?.includes('Certification')) return 'Cert';
  return 'UG';
};

const AcademicHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const [curricula, setCurricula] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = () => {
    academicService.getAll().then(({ data }) => setCurricula(data.curricula || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteId(id);
    try {
      await academicService.delete(id);
      setCurricula(p => p.filter(c => c._id !== id));
      toast.success('Curriculum deleted.');
    } catch { toast.error('Delete failed'); }
    finally { setDeleteId(null); }
  };

  const filtered = curricula.filter(c =>
    !search || `${c.degree} ${c.branch} ${c.regulation} ${c.programType}`.toLowerCase().includes(search.toLowerCase())
  );

  const uniqueDegrees = new Set(curricula.map(c => c.degree)).size;

  if (loading) return <LoadingSpinner text="Loading academic curricula..." />;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-indigo-600 via-primary-600 to-purple-700 px-4 sm:px-6 lg:px-8 pt-10 pb-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <GraduationCap size={22} className="text-white" />
                </div>
                <span className="text-white/70 text-sm font-medium uppercase tracking-widest">Academic Curriculum</span>
              </div>
              <h1 className="text-3xl font-extrabold text-white mb-1">Semester Curricula</h1>
              <p className="text-indigo-200 text-sm">University-level OBE-based semester curriculum designs</p>
            </div>
            <button
              onClick={() => navigate('/academic/generate')}
              className="flex items-center gap-2 bg-white text-primary-700 font-bold px-5 py-2.5 rounded-xl hover:bg-primary-50 transition-colors shadow-lg text-sm flex-shrink-0"
            >
              <Plus size={16} /> New Curriculum
            </button>
          </div>

          {/* Stats strip */}
          <div className="grid grid-cols-2 gap-4 mt-8">
            {[
              { label: 'Total Curricula', value: curricula.length, icon: <BookOpen size={16} /> },
              { label: 'Degree Programs', value: uniqueDegrees, icon: <Award size={16} /> },
            ].map(s => (
              <div key={s.label} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-white border border-white/20">
                <div className="flex items-center gap-2 text-white/70 text-xs font-medium mb-1">
                  {s.icon} {s.label}
                </div>
                <div className="text-2xl font-extrabold">{s.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 pb-12">

        {curricula.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm text-center py-20">
            <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <GraduationCap size={40} className="text-indigo-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Academic Curricula Yet</h3>
            <p className="text-gray-400 text-sm mb-8 max-w-sm mx-auto">Generate your first university-level semester curriculum with AI — covering subjects, syllabus, outcomes, and more.</p>
            <button
              onClick={() => navigate('/academic/generate')}
              className="inline-flex items-center gap-2 bg-primary-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-primary-700 transition-colors"
            >
              <Plus size={16} /> Generate Your First Curriculum
            </button>
          </div>
        ) : (
          <>
            {/* Search */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3 mb-6 flex items-center gap-3">
              <Search size={16} className="text-gray-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search by degree, branch, regulation..."
                className="flex-1 text-sm text-gray-700 outline-none placeholder-gray-400"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              {search && (
                <button onClick={() => setSearch('')} className="text-xs text-gray-400 hover:text-gray-600">Clear</button>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <Search size={32} className="mx-auto mb-3 opacity-30" />
                <p className="font-medium">No results found for "{search}"</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filtered.map(c => {
                  const subjects: any[] = c.curriculumData?.subjects || [];
                  const theoryCount = subjects.filter((s: any) => s.type === 'Theory').length;
                  const labCount = subjects.filter((s: any) => s.type === 'Lab').length;
                  const gradColor = getDegreeColor(c.degree);

                  return (
                    <div
                      key={c._id}
                      onClick={() => navigate(`/academic/${c._id}`)}
                      className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer overflow-hidden group"
                    >
                      {/* Card gradient header */}
                      <div className={`bg-gradient-to-r ${gradColor} p-5 relative overflow-hidden`}>
                        <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
                        <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/10 rounded-full translate-y-6 -translate-x-6" />
                        <div className="relative">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="inline-block bg-white/20 text-white text-xs font-bold px-2 py-0.5 rounded-full mb-2">
                                {getProgramTypeShort(c.programType)}
                              </span>
                              <h3 className="text-white font-extrabold text-lg leading-tight">{c.degree}</h3>
                              <p className="text-white/80 text-sm mt-0.5 line-clamp-1">{c.branch}</p>
                            </div>
                            <div className="bg-white/20 rounded-xl px-3 py-2 text-center flex-shrink-0">
                              <p className="text-white font-extrabold text-xl leading-none">S{c.semester}</p>
                              <p className="text-white/70 text-[10px] font-medium mt-0.5">SEM</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Card body */}
                      <div className="p-4">
                        <div className="flex flex-wrap gap-2 mb-4">
                          <span className="badge bg-indigo-50 text-indigo-700 border border-indigo-100">{c.regulation}</span>
                          <span className="badge bg-gray-100 text-gray-600">{c.academicYear}</span>
                          {c.curriculumPattern && (
                            <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-100">{c.curriculumPattern}</span>
                          )}
                        </div>

                        {subjects.length > 0 && (
                          <div className="grid grid-cols-3 gap-2 mb-4">
                            {[
                              { label: 'Subjects', value: subjects.length, color: 'bg-primary-50 text-primary-700' },
                              { label: 'Theory', value: theoryCount, color: 'bg-green-50 text-green-700' },
                              { label: 'Lab', value: labCount, color: 'bg-blue-50 text-blue-700' },
                            ].map(s => (
                              <div key={s.label} className={`${s.color} rounded-lg p-2 text-center`}>
                                <p className="text-base font-extrabold leading-none">{s.value}</p>
                                <p className="text-[10px] font-medium mt-0.5 opacity-80">{s.label}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                          <div className="flex items-center gap-1.5 text-xs text-gray-400">
                            <Calendar size={11} />
                            {formatDate(c.createdAt)}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={e => handleDelete(c._id, e)}
                              disabled={deleteId === c._id}
                              className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                            <div className="flex items-center gap-1 text-xs text-primary-600 font-semibold group-hover:gap-2 transition-all">
                              View <ChevronRight size={14} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AcademicHistoryPage;
