import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Plus, Trash2, Copy, Clock, ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import { curriculumService } from '../services';
import { Curriculum } from '../types';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import { formatDate, skillLevelColor } from '../utils/helpers';
import toast from 'react-hot-toast';

const SKILL_DOT: Record<string, string> = {
  beginner: 'bg-green-500', intermediate: 'bg-blue-500', advanced: 'bg-orange-500', expert: 'bg-purple-500',
};

const CurriculumHistoryPage: React.FC = () => {
  const [curricula, setCurricula] = useState<Curriculum[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [domain, setDomain] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchCurricula = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit: 12, sortBy };
      if (search) params.search = search;
      if (domain) params.domain = domain;
      const { data } = await curriculumService.getAll(params);
      setCurricula(data.curricula || []);
      setTotalPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch {}
    finally { setLoading(false); }
  }, [page, search, domain, sortBy]);

  useEffect(() => { fetchCurricula(); }, [fetchCurricula]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try { await curriculumService.delete(deleteId); toast.success('Deleted'); setDeleteId(null); fetchCurricula(); }
    catch { toast.error('Delete failed'); }
  };

  const handleDuplicate = async (id: string, name: string) => {
    try { await curriculumService.duplicate(id); toast.success(`"${name}" duplicated`); fetchCurricula(); }
    catch { toast.error('Duplicate failed'); }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-700 via-indigo-700 to-purple-700 px-6 pt-8 pb-16">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <BookOpen size={20} className="text-white" />
              </div>
              <div>
                <p className="text-indigo-200 text-xs font-semibold uppercase tracking-widest">Course Generator</p>
                <h1 className="text-2xl font-extrabold text-white leading-tight">Curriculum History</h1>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-white/60 text-sm">{total} curricula</span>
              <Link to="/curriculum/generate"
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-indigo-700 font-bold text-sm hover:bg-indigo-50 transition-all shadow">
                <Plus size={15} /> New Curriculum
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 -mt-8 pb-16">
        {/* Filter bar */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-6 py-4 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-2 flex-1 border border-gray-200 rounded-xl px-3 py-2 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
            <Search size={15} className="text-gray-400 flex-shrink-0" />
            <input className="flex-1 text-sm bg-transparent outline-none text-gray-700 placeholder-gray-400"
              placeholder="Search curricula…" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2">
            <SlidersHorizontal size={14} className="text-gray-400 flex-shrink-0" />
            <input className="text-sm bg-transparent outline-none text-gray-700 placeholder-gray-400 w-36"
              placeholder="Filter by domain…" value={domain} onChange={e => { setDomain(e.target.value); setPage(1); }} />
          </div>
          <select className="input w-40" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="createdAt">Latest First</option>
            <option value="courseName">Name A–Z</option>
            <option value="domain">Domain</option>
          </select>
        </div>

        {loading ? <LoadingSpinner text="Loading curricula…" /> : curricula.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 text-center py-20">
            <BookOpen size={44} className="text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 font-bold text-lg">No curricula found</p>
            <p className="text-sm text-gray-400 mb-6 mt-1">Generate your first curriculum to get started</p>
            <Link to="/curriculum/generate" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition-all">
              <Plus size={15} /> Generate Curriculum
            </Link>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
              {curricula.map(c => (
                <div key={c._id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 hover:-translate-y-0.5 hover:shadow-md hover:border-gray-300 transition-all duration-200 group">
                  <div className="flex items-start justify-between gap-2 mb-4">
                    <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <BookOpen size={18} className="text-indigo-600" />
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleDuplicate(c._id, c.courseName)}
                        className="p-1.5 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors">
                        <Copy size={13} />
                      </button>
                      <button onClick={() => setDeleteId(c._id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <Link to={`/curriculum/${c._id}`}>
                    <h3 className="font-bold text-gray-900 hover:text-indigo-600 transition-colors leading-snug mb-1 text-[15px]">{c.courseName}</h3>
                  </Link>
                  <p className="text-sm text-slate-500 mb-4">{c.domain}</p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg capitalize">
                      <span className={`w-1.5 h-1.5 rounded-full ${SKILL_DOT[c.skillLevel] || 'bg-gray-400'}`} />
                      {c.skillLevel}
                    </span>
                    <span className="text-xs text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">{c.duration}</span>
                    <span className="text-xs text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg font-semibold">
                      {c.numberOfSemesters} sem
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-400 pt-3 border-t border-gray-100">
                    <Clock size={11} /> {formatDate(c.createdAt)}
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3">
                <button onClick={() => setPage(p => p - 1)} disabled={page === 1}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-200 bg-white text-gray-700 text-sm font-semibold hover:border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                  <ChevronLeft size={15} /> Previous
                </button>
                <span className="text-sm text-gray-500 font-medium px-2">{page} / {totalPages}</span>
                <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-200 bg-white text-gray-700 text-sm font-semibold hover:border-gray-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
                  Next <ChevronRight size={15} />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Curriculum" size="sm">
        <p className="text-gray-500 text-sm mb-5">This action cannot be undone.</p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
};

export default CurriculumHistoryPage;
