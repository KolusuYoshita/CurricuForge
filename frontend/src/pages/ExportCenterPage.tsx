import React, { useEffect, useState } from 'react';
import { Download, FileText, File } from 'lucide-react';
import { exportService, curriculumService } from '../services';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { formatDateTime, downloadFile } from '../utils/helpers';
import { Curriculum } from '../types';
import toast from 'react-hot-toast';

const ExportCenterPage: React.FC = () => {
  const [curricula, setCurricula] = useState<Curriculum[]>([]);
  const [exports, setExports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<Record<string, 'pdf' | 'docx' | null>>({});
  const [selectedCurriculum, setSelectedCurriculum] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const [currRes, expRes] = await Promise.all([
          curriculumService.getAll({ limit: 100 }),
          exportService.getExports(),
        ]);
        setCurricula(currRes.data.curricula || []);
        setExports(expRes.data.exports || []);
      } catch {}
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const handleExport = async (id: string, type: 'pdf' | 'docx') => {
    setExporting((prev) => ({ ...prev, [`${id}-${type}`]: type }));
    try {
      const curriculum = curricula.find(c => c._id === id);
      const { data } = type === 'pdf'
        ? await exportService.exportPDF(id)
        : await exportService.exportDOCX(id);
      downloadFile(data, `${curriculum?.courseName || 'curriculum'}.${type}`);
      toast.success(`${type.toUpperCase()} exported successfully!`);
      const expRes = await exportService.getExports();
      setExports(expRes.data.exports || []);
    } catch { toast.error('Export failed'); }
    finally { setExporting((prev) => ({ ...prev, [`${id}-${type}`]: null })); }
  };

  if (loading) return <LoadingSpinner text="Loading export center..." />;

  const selected = curricula.find(c => c._id === selectedCurriculum);
  const pdfCount = exports.filter(e => e.exportType === 'pdf').length;
  const docxCount = exports.filter(e => e.exportType === 'docx').length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-br from-primary-700 via-primary-600 to-indigo-700 px-6 pt-8 pb-16">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <Download size={20} className="text-white" />
            </div>
            <div>
              <p className="text-primary-200 text-xs font-semibold uppercase tracking-widest">Export</p>
              <h1 className="text-2xl font-extrabold text-white leading-tight">Export Center</h1>
            </div>
            {exports.length > 0 && (
              <div className="ml-auto px-4 py-2 rounded-xl bg-white/15 text-white text-sm font-semibold">
                {exports.length} exports
              </div>
            )}
          </div>
          <p className="text-primary-200 text-sm mt-2" style={{ marginLeft: '52px' }}>Export your curricula as professional PDF or DOCX documents.</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 -mt-8 pb-16 space-y-5">

        {/* Stats strip */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Exports', value: exports.length, color: 'text-primary-600', bg: 'bg-white border-primary-100' },
            { label: 'PDF Exports', value: pdfCount, color: 'text-red-600', bg: 'bg-white border-red-100' },
            { label: 'DOCX Exports', value: docxCount, color: 'text-blue-600', bg: 'bg-white border-blue-100' },
          ].map(s => (
            <div key={s.label} className={`${s.bg} border rounded-2xl p-4 text-center shadow-sm`}>
              <div className={`text-3xl font-extrabold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-gray-500 mt-1 font-medium">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Export Generator */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50/60">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Download size={15} className="text-primary-600" />
            </div>
            <h3 className="font-bold text-gray-900 text-sm">Export Curriculum</h3>
          </div>
          <div className="px-6 py-5 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Select Curriculum</label>
              <select
                className="input"
                value={selectedCurriculum}
                onChange={(e) => setSelectedCurriculum(e.target.value)}
              >
                <option value="">Choose a curriculum...</option>
                {curricula.map((c) => (
                  <option key={c._id} value={c._id}>{c.courseName}</option>
                ))}
              </select>
            </div>

            {selected && (
              <div className="p-4 bg-gradient-to-r from-primary-50 to-indigo-50 border border-primary-100 rounded-xl flex items-center gap-3">
                <div className="w-9 h-9 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FileText size={16} className="text-primary-600" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-sm">{selected.courseName}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{selected.domain} · {selected.skillLevel} · {selected.duration}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                disabled={!selectedCurriculum || !!exporting[`${selectedCurriculum}-pdf`]}
                onClick={() => handleExport(selectedCurriculum, 'pdf')}
                className={`flex flex-col items-center gap-3 p-5 border-2 rounded-xl transition-all ${
                  selectedCurriculum
                    ? 'border-red-200 hover:border-red-400 hover:bg-red-50 cursor-pointer'
                    : 'border-gray-100 opacity-50 cursor-not-allowed'
                }`}
              >
                {exporting[`${selectedCurriculum}-pdf`]
                  ? <div className="w-7 h-7 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
                  : <FileText size={28} className="text-red-500" />}
                <div className="text-center">
                  <p className="font-semibold text-gray-900 text-sm">Export PDF</p>
                  <p className="text-xs text-gray-500">Print-ready format</p>
                </div>
              </button>

              <button
                disabled={!selectedCurriculum || !!exporting[`${selectedCurriculum}-docx`]}
                onClick={() => handleExport(selectedCurriculum, 'docx')}
                className={`flex flex-col items-center gap-3 p-5 border-2 rounded-xl transition-all ${
                  selectedCurriculum
                    ? 'border-blue-200 hover:border-blue-400 hover:bg-blue-50 cursor-pointer'
                    : 'border-gray-100 opacity-50 cursor-not-allowed'
                }`}
              >
                {exporting[`${selectedCurriculum}-docx`]
                  ? <div className="w-7 h-7 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                  : <File size={28} className="text-blue-500" />}
                <div className="text-center">
                  <p className="font-semibold text-gray-900 text-sm">Export DOCX</p>
                  <p className="text-xs text-gray-500">Editable Word document</p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Export History */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50/60">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <FileText size={15} className="text-primary-600" />
            </div>
            <h3 className="font-bold text-gray-900 text-sm">Export History</h3>
          </div>
          <div className="px-6 py-5">
            {exports.length === 0 ? (
              <div className="text-center py-10">
                <Download size={36} className="text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400 font-semibold">No exports yet</p>
                <p className="text-sm text-gray-300 mt-1">Export a curriculum above to see history here.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {exports.map((exp) => (
                  <div key={exp._id} className="flex items-center gap-4 p-3.5 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${exp.exportType === 'pdf' ? 'bg-red-100' : 'bg-blue-100'}`}>
                      {exp.exportType === 'pdf'
                        ? <FileText size={15} className="text-red-500" />
                        : <File size={15} className="text-blue-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm truncate">
                        {exp.curriculumId?.courseName || exp.fileName}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5 uppercase font-semibold">{exp.exportType}</p>
                    </div>
                    <span className="text-xs text-gray-400 flex-shrink-0">{formatDateTime(exp.createdAt)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportCenterPage;
