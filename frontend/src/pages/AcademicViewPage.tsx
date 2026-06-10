import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, BookOpen, Zap, Download, Trash2,
  ChevronDown, CheckCircle, Target, BarChart3, FileText,
  AlertTriangle, Printer, Table, Clock, Hash, Layers, Award
} from 'lucide-react';
import { academicService } from '../services';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Modal from '../components/ui/Modal';
import { formatDate } from '../utils/helpers';
import toast from 'react-hot-toast';

interface Subject { code: string; name: string; type: string; ltp: string; credits: number; hoursPerWeek: number; category: string; }
interface CourseDetail { courseDetails: Record<string, unknown>; }

const UNIT_OPTIONS = [4, 5, 6, 8];

const typeColor = (t: string) => {
  if (t === 'Lab') return 'bg-blue-100 text-blue-700';
  if (t === 'Project') return 'bg-purple-100 text-purple-700';
  if (t === 'Internship') return 'bg-orange-100 text-orange-700';
  return 'bg-green-100 text-green-700';
};
const categoryColor = (c: string) => {
  if (c === 'Core') return 'bg-primary-100 text-primary-700';
  if (c === 'Elective') return 'bg-yellow-100 text-yellow-700';
  if (c === 'Open Elective') return 'bg-pink-100 text-pink-700';
  return 'bg-gray-100 text-gray-600';
};

const downloadCSV = (filename: string, headers: string[], rows: (string | number)[][]) => {
  const csvContent = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
};

const printSubjectTable = (curriculum: any, subjects: Subject[]) => {
  const totalCredits = subjects.reduce((a, s) => a + (s.credits || 0), 0);
  const totalHours = subjects.reduce((a, s) => a + (s.hoursPerWeek || 0), 0);
  const rows = subjects.map((s, i) => `
    <tr style="background:${i % 2 === 0 ? '#fff' : '#f8fafc'}">
      <td style="padding:9px 12px;font-family:monospace;font-weight:700;color:#4f46e5">${s.code}</td>
      <td style="padding:9px 12px;font-weight:500">${s.name}</td>
      <td style="padding:9px 12px"><span style="background:${s.type === 'Lab' ? '#dbeafe' : s.type === 'Project' ? '#ede9fe' : '#dcfce7'};color:${s.type === 'Lab' ? '#1d4ed8' : s.type === 'Project' ? '#7c3aed' : '#15803d'};padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600">${s.type}</span></td>
      <td style="padding:9px 12px"><span style="background:#e0e7ff;color:#4338ca;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600">${s.category}</span></td>
      <td style="padding:9px 12px;text-align:center;font-weight:700">${s.credits}</td>
      <td style="padding:9px 12px;text-align:center">${s.hoursPerWeek}</td>
    </tr>`).join('');

  const w = window.open('', '_blank');
  if (!w) return;
  w.document.write(`<!DOCTYPE html><html><head><title>Subject Table &mdash; ${curriculum.degree} Sem ${curriculum.semester}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; font-size: 13px; color: #1f2937; background: #fff; }
    .page { padding: 32px 40px; }
    .header { border-bottom: 3px solid #4f46e5; padding-bottom: 16px; margin-bottom: 24px; }
    .header h1 { font-size: 20px; font-weight: 800; color: #1e1b4b; }
    .header .sub { font-size: 12px; color: #6b7280; margin-top: 4px; }
    .meta { display: flex; gap: 24px; margin-bottom: 20px; flex-wrap: wrap; }
    .meta-item { background: #f1f5f9; border-radius: 8px; padding: 8px 14px; }
    .meta-item .label { font-size: 10px; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .meta-item .value { font-size: 13px; font-weight: 700; color: #1e293b; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; }
    thead tr { background: #4f46e5; color: white; }
    thead th { padding: 10px 12px; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700; }
    tbody td { border-bottom: 1px solid #f1f5f9; font-size: 13px; }
    tfoot td { padding: 10px 12px; font-weight: 700; background: #eef2ff; border-top: 2px solid #c7d2fe; }
    .footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #9ca3af; display: flex; justify-content: space-between; }
    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style></head><body><div class="page">
  <div class="header">
    <h1>${curriculum.degree} &mdash; ${curriculum.branch}</h1>
    <div class="sub">Semester ${curriculum.semester} Subject Structure &nbsp;|&nbsp; ${curriculum.regulation} &nbsp;|&nbsp; ${curriculum.academicYear}</div>
  </div>
  <div class="meta">
    <div class="meta-item"><div class="label">Program</div><div class="value">${curriculum.programType}</div></div>
    <div class="meta-item"><div class="label">Degree</div><div class="value">${curriculum.degree}</div></div>
    <div class="meta-item"><div class="label">Branch</div><div class="value">${curriculum.branch}</div></div>
    <div class="meta-item"><div class="label">Regulation</div><div class="value">${curriculum.regulation}</div></div>
    <div class="meta-item"><div class="label">Semester</div><div class="value">${curriculum.semester}</div></div>
  </div>
  <table>
    <thead><tr>
      <th>Subject Code</th><th>Subject Name</th><th>Type</th><th>Category</th><th style="text-align:center">Credits</th><th style="text-align:center">Hrs/Week</th>
    </tr></thead>
    <tbody>${rows}</tbody>
    <tfoot><tr>
      <td colspan="4" style="text-align:right;padding:10px 12px">Total</td>
      <td style="text-align:center;color:#4f46e5;font-size:15px">${totalCredits}</td>
      <td style="text-align:center">${totalHours}</td>
    </tr></tfoot>
  </table>
  <div class="footer">
    <span>CurricuForge &mdash; Academic Curriculum Platform</span>
    <span>Generated on ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
  </div>
</div><script>window.onload=()=>{window.print();}<\/script></body></html>`);
  w.document.close();
};

const printCourseSyllabus = (curriculum: any, subject: Subject, cdata: any) => {
  const units = (cdata.units || []).map((unit: any) => `
    <div class="unit">
      <div class="unit-header"><span class="unit-no">UNIT ${unit.unitNo}</span><span class="unit-title">${unit.title}</span><span class="unit-hours">${unit.hours} Hours</span></div>
      <div class="unit-body">
        ${unit.topics?.length ? `<div class="unit-section"><div class="section-label">Topics</div><div class="topics">${unit.topics.map((t: string) => `<span class="topic-chip">${t}</span>`).join('')}</div></div>` : ''}
        ${unit.subtopics?.length ? `<div class="unit-section"><div class="section-label">Sub-topics</div><ul class="sub-list">${unit.subtopics.map((st: string) => `<li>${st}</li>`).join('')}</ul></div>` : ''}
        ${unit.learningOutcomes?.length ? `<div class="unit-section"><div class="section-label">Learning Outcomes</div><ul class="lo-list">${unit.learningOutcomes.map((lo: string) => `<li>&#10003; ${lo}</li>`).join('')}</ul></div>` : ''}
      </div>
    </div>`).join('');

  const outcomes = (cdata.outcomes || []).map((co: any) =>
    `<tr><td style="font-weight:700;color:#4f46e5;font-family:monospace">${co.co}</td><td>${co.statement}</td><td><span style="background:#ede9fe;color:#7c3aed;padding:2px 8px;border-radius:4px;font-size:11px;font-weight:600">${co.bloomsLevel}</span></td></tr>`
  ).join('');

  const internalRows = (cdata.assessments?.internal || []).map((a: any) =>
    `<tr><td>${a.type}</td><td>${a.description || ''}</td><td style="text-align:center;font-weight:700;color:#4f46e5">${a.marks}</td></tr>`
  ).join('');

  const textbooks = (cdata.textbooks || []).map((b: any) =>
    `<li><strong>${b.title}</strong> &mdash; ${b.author}, ${b.publisher}${b.year ? ', ' + b.year : ''}</li>`
  ).join('');

  const references = (cdata.references || []).map((b: any) =>
    `<li><strong>${b.title}</strong> &mdash; ${b.author}, ${b.publisher}${b.year ? ', ' + b.year : ''}</li>`
  ).join('');

  const labs = (cdata.labExperiments || []).map((exp: any) =>
    `<tr><td style="text-align:center;font-weight:700">${exp.no}</td><td style="font-weight:600">${exp.title}</td><td>${exp.objective}</td></tr>`
  ).join('');

  const certifications = (cdata.certifications || []).filter(Boolean).map((c: string) =>
    `<span class="cert-chip">${c}</span>`
  ).join('');

  const moocs = (cdata.moocs || []).map((m: any) =>
    `<li><strong>${m.platform}:</strong> ${m.courseName}</li>`
  ).join('');

  const w = window.open('', '_blank');
  if (!w) return;
  w.document.write(`<!DOCTYPE html><html><head><title>${subject.name} &mdash; Course Syllabus</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, sans-serif; font-size: 13px; color: #1f2937; background: #fff; line-height: 1.5; }
    .page { padding: 32px 40px; max-width: 900px; margin: 0 auto; }
    .doc-header { background: #4f46e5; color: white; padding: 20px 24px; border-radius: 8px; margin-bottom: 24px; }
    .doc-header h1 { font-size: 18px; font-weight: 800; }
    .doc-header .meta-row { display: flex; gap: 20px; margin-top: 10px; flex-wrap: wrap; }
    .doc-header .meta-item { font-size: 11px; opacity: 0.85; }
    .doc-header .meta-item strong { opacity: 1; font-size: 12px; }
    .info-strip { display: grid; grid-template-columns: repeat(4,1fr); gap: 10px; margin-bottom: 20px; }
    .info-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px 12px; text-align: center; }
    .info-box .label { font-size: 10px; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .info-box .value { font-size: 15px; font-weight: 800; color: #1e293b; margin-top: 3px; }
    .section { margin-bottom: 20px; page-break-inside: avoid; }
    .section-header { background: #1e1b4b; color: white; padding: 8px 14px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; border-radius: 6px 6px 0 0; }
    .section-body { border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 6px 6px; padding: 14px 16px; background: #fff; }
    .obj-list { list-style: none; counter-reset: obj; } .obj-list li { counter-increment: obj; padding: 5px 0; border-bottom: 1px solid #f1f5f9; display: flex; gap: 10px; } .obj-list li::before { content: counter(obj); background: #e0e7ff; color: #4f46e5; width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0; margin-top: 1px; }
    table { width: 100%; border-collapse: collapse; } th { background: #f1f5f9; padding: 8px 10px; text-align: left; font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; border-bottom: 2px solid #e2e8f0; } td { padding: 8px 10px; border-bottom: 1px solid #f1f5f9; font-size: 12px; vertical-align: top; }
    .unit { margin-bottom: 16px; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; page-break-inside: avoid; }
    .unit-header { background: #4f46e5; color: white; padding: 10px 16px; display: flex; align-items: center; gap: 12px; }
    .unit-no { background: rgba(255,255,255,0.2); padding: 3px 10px; border-radius: 4px; font-size: 11px; font-weight: 800; letter-spacing: 0.05em; }
    .unit-title { font-weight: 700; font-size: 13px; flex: 1; }
    .unit-hours { font-size: 11px; opacity: 0.8; white-space: nowrap; }
    .unit-body { padding: 12px 16px; background: #fafafa; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .unit-section .section-label { font-size: 10px; font-weight: 700; color: #6b7280; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 6px; }
    .topics { display: flex; flex-wrap: wrap; gap: 5px; }
    .topic-chip { background: #dbeafe; color: #1d4ed8; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; }
    .sub-list, .lo-list { list-style: none; } .sub-list li, .lo-list li { font-size: 12px; color: #374151; padding: 2px 0; padding-left: 12px; position: relative; } .sub-list li::before { content: '\\25B8'; position: absolute; left: 0; color: #4f46e5; } .lo-list li { color: #065f46; }
    .book-list { list-style: none; counter-reset: book; } .book-list li { counter-increment: book; padding: 7px 0; border-bottom: 1px solid #f1f5f9; display: flex; gap: 10px; font-size: 12px; } .book-list li::before { content: counter(book); background: #4f46e5; color: white; width: 20px; height: 20px; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0; }
    .ref-list { list-style: none; counter-reset: ref; } .ref-list li { counter-increment: ref; padding: 7px 0; border-bottom: 1px solid #f1f5f9; display: flex; gap: 10px; font-size: 12px; } .ref-list li::before { content: counter(ref); background: #94a3b8; color: white; width: 20px; height: 20px; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex-shrink: 0; }
    .cert-chip { background: #fef9c3; color: #854d0e; padding: 3px 10px; border-radius: 4px; font-size: 11px; font-weight: 600; display: inline-block; margin: 2px; border: 1px solid #fde68a; }
    .footer { margin-top: 28px; padding-top: 12px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #9ca3af; display: flex; justify-content: space-between; }
    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } .page { padding: 20px 24px; } }
  </style></head><body><div class="page">

  <div class="doc-header">
    <h1>${subject.name}</h1>
    <div class="meta-row">
      <div class="meta-item"><strong>Code:</strong> ${subject.code}</div>
      <div class="meta-item"><strong>Type:</strong> ${subject.type}</div>
      <div class="meta-item"><strong>Category:</strong> ${subject.category}</div>
      <div class="meta-item"><strong>Regulation:</strong> ${curriculum.regulation}</div>
      <div class="meta-item"><strong>Academic Year:</strong> ${curriculum.academicYear}</div>
    </div>
  </div>

  <div class="info-strip">
    <div class="info-box"><div class="label">Credits</div><div class="value">${subject.credits}</div></div>
    <div class="info-box"><div class="label">Hours/Week</div><div class="value">${subject.hoursPerWeek}</div></div>
    <div class="info-box"><div class="label">Total Units</div><div class="value">${(cdata.units || []).length}</div></div>
    <div class="info-box"><div class="label">Total Hours</div><div class="value">${(cdata.units || []).reduce((a: number, u: any) => a + (u.hours || 0), 0)}</div></div>
  </div>

  ${cdata.prerequisites?.length ? `<div class="section"><div class="section-header">Prerequisites</div><div class="section-body"><div class="topics">${cdata.prerequisites.map((p: string) => `<span class="topic-chip">${p}</span>`).join('')}</div></div></div>` : ''}

  ${cdata.objectives?.length ? `<div class="section"><div class="section-header">Course Objectives</div><div class="section-body"><ol class="obj-list">${cdata.objectives.map((o: string) => `<li>${o}</li>`).join('')}</ol></div></div>` : ''}

  ${outcomes ? `<div class="section"><div class="section-header">Course Outcomes (COs) &mdash; Bloom's Taxonomy Mapping</div><div class="section-body"><table><thead><tr><th style="width:60px">CO</th><th>Statement</th><th style="width:120px">Bloom's Level</th></tr></thead><tbody>${outcomes}</tbody></table></div></div>` : ''}

  ${units ? `<div class="section"><div class="section-header">Unit-wise Syllabus</div><div class="section-body" style="padding:0">${units}</div></div>` : ''}

  ${internalRows || cdata.assessments?.external ? `<div class="section"><div class="section-header">Assessment Strategy</div><div class="section-body"><table><thead><tr><th>Type</th><th>Description</th><th style="text-align:center;width:80px">Marks</th></tr></thead><tbody>${internalRows}${cdata.assessments?.external ? `<tr style="background:#f0fdf4"><td style="font-weight:600">End Semester Exam</td><td>Duration: ${cdata.assessments.external.duration}</td><td style="text-align:center;font-weight:700;color:#15803d">${cdata.assessments.external.marks}</td></tr>` : ''}</tbody></table></div></div>` : ''}

  ${textbooks ? `<div class="section"><div class="section-header">Recommended Textbooks</div><div class="section-body"><ol class="book-list">${textbooks}</ol></div></div>` : ''}

  ${references ? `<div class="section"><div class="section-header">Reference Books</div><div class="section-body"><ol class="ref-list">${references}</ol></div></div>` : ''}

  ${labs ? `<div class="section"><div class="section-header">Lab Experiments</div><div class="section-body"><table><thead><tr><th style="width:40px;text-align:center">No.</th><th style="width:220px">Title</th><th>Objective</th></tr></thead><tbody>${labs}</tbody></table></div></div>` : ''}

  ${certifications ? `<div class="section"><div class="section-header">Industry Certifications</div><div class="section-body">${certifications}</div></div>` : ''}

  ${moocs ? `<div class="section"><div class="section-header">MOOCs / NPTEL / Coursera</div><div class="section-body"><ul style="list-style:none">${moocs}</ul></div></div>` : ''}

  <div class="footer">
    <span>${curriculum.degree} &mdash; ${curriculum.branch} | Semester ${curriculum.semester} | ${curriculum.regulation}</span>
    <span>CurricuForge &nbsp;|&nbsp; ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
  </div>

</div><script>window.onload=()=>{window.print();}<\/script></body></html>`);
  w.document.close();
};

const Section: React.FC<{ title: string; children: React.ReactNode }> =
  ({ title, children }) => (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-5 py-3 bg-gray-50 border-b border-gray-200">
        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest">{title}</h4>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );

const AcademicViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [curriculum, setCurriculum] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('subjects');
  const [deleteModal, setDeleteModal] = useState(false);
  const [backModal, setBackModal] = useState(false);
  const [unitCount, setUnitCount] = useState<Record<string, number>>({});
  const [generatingCourse, setGeneratingCourse] = useState<string | null>(null);
  const [courseDetails, setCourseDetails] = useState<Record<string, CourseDetail>>({});
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null);
  const [genOptions] = useState<Record<string, boolean>>({
    detailedSyllabus: true, courseOutcomes: true, assessmentMethods: true,
    textbooks: true, referenceBooks: true, labExperiments: true,
    industryCertifications: true, moocs: true,
  });

  useEffect(() => {
    academicService.getOne(id!).then(({ data }) => {
      setCurriculum(data.curriculum);
      const existing = data.curriculum.curriculumData?.courseDetails || [];
      const map: Record<string, CourseDetail> = {};
      existing.forEach((c: any) => { if (c?.courseDetails?.code) map[c.courseDetails.code] = c; });
      setCourseDetails(map);
    }).catch(() => navigate('/academic')).finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    try { await academicService.delete(id!); toast.success('Deleted'); navigate('/academic'); }
    catch { toast.error('Delete failed'); }
  };

  const handleGenerateCourse = async (subject: Subject) => {
    const units = unitCount[subject.code] || 5;
    setGeneratingCourse(subject.code);
    try {
      const { data } = await academicService.generateCourse({ curriculumId: id, subject, units, options: genOptions });
      setCourseDetails(prev => ({ ...prev, [subject.code]: data.courseData }));
      setExpandedCourse(subject.code);
      toast.success(`${subject.name} generated!`);
    } catch { toast.error('Course generation failed'); }
    finally { setGeneratingCourse(null); }
  };

  if (loading) return <LoadingSpinner text="Loading curriculum..." />;
  if (!curriculum) return null;

  const cd = curriculum.curriculumData || {};
  const subjects: Subject[] = cd.subjects || [];
  const summary = cd.programSummary;
  const readiness = cd.industryReadiness;
  const totalCredits = subjects.reduce((a, s) => a + (s.credits || 0), 0);
  const theoryCount = subjects.filter(s => s.type === 'Theory').length;
  const labCount = subjects.filter(s => s.type === 'Lab').length;

  const tabs = [
    { id: 'subjects', label: 'Subject Table', icon: <Table size={15} /> },
    { id: 'courses', label: 'Course Details', icon: <FileText size={15} /> },
    ...(summary ? [{ id: 'program', label: 'Program Outcomes', icon: <Target size={15} /> }] : []),
    ...(readiness ? [{ id: 'readiness', label: 'Industry Readiness', icon: <BarChart3 size={15} /> }] : []),
  ];

  const downloadSubjectTable = () => {
    downloadCSV(
      `${curriculum.degree}_Sem${curriculum.semester}_subjects.csv`,
      ['Subject Code', 'Subject Name', 'Type', 'Category', 'Credits', 'Hours/Week'],
      subjects.map(s => [s.code, s.name, s.type, s.category, s.credits, s.hoursPerWeek])
    );
    toast.success('Subject table downloaded as CSV');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-5">
          <button onClick={() => setBackModal(true)}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors">
            <ArrowLeft size={16} /> Back
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold text-gray-900 truncate">{curriculum.degree} &mdash; {curriculum.branch}</h1>
              <span className="badge bg-primary-100 text-primary-700">Sem {curriculum.semester}</span>
              <span className="badge bg-gray-100 text-gray-600">{curriculum.regulation}</span>
              <span className="badge bg-indigo-100 text-indigo-700">{curriculum.academicYear}</span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              {curriculum.programType} &middot; {curriculum.curriculumPattern} &middot; Generated {formatDate(curriculum.createdAt)}
            </p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <Button variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setDeleteModal(true)}>Delete</Button>
          </div>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
          {[
            { label: 'Total Subjects', value: subjects.length, color: 'text-primary-600', bg: 'bg-primary-50 border-primary-100' },
            { label: 'Theory', value: theoryCount, color: 'text-green-600', bg: 'bg-green-50 border-green-100' },
            { label: 'Lab', value: labCount, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
            { label: 'Total Credits', value: totalCredits, color: 'text-purple-600', bg: 'bg-purple-50 border-purple-100' },
            { label: 'Courses Generated', value: Object.keys(courseDetails).length, color: 'text-orange-600', bg: 'bg-orange-50 border-orange-100' },
          ].map(s => (
            <div key={s.label} className={`${s.bg} border rounded-xl p-3 text-center`}>
              <div className={`text-2xl font-extrabold ${s.color}`}>{s.value}</div>
              <div className="text-xs text-gray-500 mt-0.5 font-medium">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-5 overflow-x-auto">
          <nav className="flex gap-1 min-w-max">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap
                  ${activeTab === t.id ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                {t.icon} {t.label}
              </button>
            ))}
          </nav>
        </div>

        {/* SUBJECT TABLE */}
        {activeTab === 'subjects' && (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="px-5 py-3.5 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 text-sm">Semester {curriculum.semester} — Subject Structure</h3>
                <p className="text-xs text-gray-400 mt-0.5">{curriculum.degree} · {curriculum.branch} · {curriculum.regulation}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={downloadSubjectTable}
                  className="flex items-center gap-1.5 text-xs bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg font-medium transition-colors">
                  <Download size={13} /> CSV
                </button>
                <button onClick={() => printSubjectTable(curriculum, subjects)}
                  className="flex items-center gap-1.5 text-xs bg-primary-600 hover:bg-primary-700 text-white px-3 py-1.5 rounded-lg font-medium transition-colors">
                  <Printer size={13} /> PDF
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-primary-600 text-white">
                    {['Subject Code', 'Subject Name', 'Type', 'Category', 'Credits', 'Hrs/Week'].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wide whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {subjects.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-12 text-gray-400">No subjects generated yet</td></tr>
                  ) : subjects.map((s, i) => (
                    <tr key={s.code} className={`border-b border-gray-100 hover:bg-primary-50/30 transition-colors ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}`}>
                      <td className="px-4 py-3 font-mono font-bold text-primary-700 whitespace-nowrap">{s.code}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">
                        <div className="flex items-center gap-2">
                          {s.name}
                          {(s.type === 'Project' || s.type === 'Internship') && (
                            <span className="text-xs text-gray-400 font-normal italic">— see Course Details tab</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className={`badge ${typeColor(s.type)}`}>{s.type}</span></td>
                      <td className="px-4 py-3"><span className={`badge ${categoryColor(s.category)}`}>{s.category}</span></td>
                      <td className="px-4 py-3 text-center font-bold text-gray-900">{s.credits}</td>
                      <td className="px-4 py-3 text-center text-gray-600">{s.hoursPerWeek}</td>
                    </tr>
                  ))}
                </tbody>
                {subjects.length > 0 && (
                  <tfoot>
                    <tr className="bg-primary-50 border-t-2 border-primary-200 font-bold">
                      <td colSpan={4} className="px-4 py-3 text-right text-sm text-gray-700">Total</td>
                      <td className="px-4 py-3 text-center text-primary-700 text-base font-extrabold">{totalCredits}</td>
                      <td className="px-4 py-3 text-center text-gray-700">{subjects.reduce((a, s) => a + (s.hoursPerWeek || 0), 0)}</td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        )}

        {/* COURSE DETAILS */}
        {activeTab === 'courses' && (
          <div className="space-y-4">
            {subjects.length === 0 && (
              <div className="bg-white rounded-xl border border-gray-200 text-center py-14 text-gray-400">
                <BookOpen size={36} className="mx-auto mb-3 opacity-25" />
                <p className="font-medium">No subjects found.</p>
                <p className="text-sm mt-1">Generate the subject table first from the Subject Table tab.</p>
              </div>
            )}

            {subjects.map(subject => {
              if (subject.type === 'Project' || subject.type === 'Internship') return null;
              const isTheoryLike = subject.type === 'Theory' || subject.category === 'Elective' || subject.category === 'Open Elective';
              const detail = courseDetails[subject.code];
              const isGenerating = generatingCourse === subject.code;
              const isExpanded = expandedCourse === subject.code;
              const cdata = detail?.courseDetails as any;
              const alreadyGenerated = !!detail;

              return (
                <div key={subject.code} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                  <div className="px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 border-b border-gray-100 bg-gray-50/50">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded font-semibold">{subject.code}</span>
                        <h3 className="font-semibold text-gray-900">{subject.name}</h3>
                        <span className={`badge ${typeColor(subject.type)}`}>{subject.type}</span>
                        <span className="badge bg-primary-100 text-primary-700">{subject.credits} Credits</span>
                        {alreadyGenerated && <span className="badge bg-green-100 text-green-700">✓ Generated</span>}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{subject.category} · {subject.hoursPerWeek}h/week</p>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      {/* Unit selector — for Theory, Elective and Open Elective */}
                      {!alreadyGenerated && isTheoryLike && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500 font-medium">Units:</span>
                          <div className="flex gap-1">
                            {UNIT_OPTIONS.map(u => (
                              <button key={u} type="button"
                                onClick={() => setUnitCount(p => ({ ...p, [subject.code]: u }))}
                                className={`w-7 h-7 rounded text-xs font-bold border transition-all
                                  ${(unitCount[subject.code] || 5) === u ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'}`}>
                                {u}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {alreadyGenerated ? (
                        <div className="flex gap-2">
                          <button onClick={() => setExpandedCourse(isExpanded ? null : subject.code)}
                            className="flex items-center gap-1.5 text-xs bg-primary-600 hover:bg-primary-700 text-white px-3 py-1.5 rounded-lg font-medium transition-colors">
                            {isExpanded ? 'Collapse' : 'View Details'}
                            <ChevronDown size={13} className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                          </button>
                          {(isTheoryLike || subject.type === 'Lab') && (
                            <button onClick={() => printCourseSyllabus(curriculum, subject, cdata)}
                              className="flex items-center gap-1.5 text-xs bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg font-medium transition-colors">
                              <Download size={13} /> Download PDF
                            </button>
                          )}
                        </div>
                      ) : (
                        <Button size="sm" loading={isGenerating} icon={<Zap size={13} />}
                          onClick={() => handleGenerateCourse(subject)}>
                          {isGenerating ? 'Generating...' : 'Generate'}
                        </Button>
                      )}
                    </div>
                  </div>

                  {alreadyGenerated && isExpanded && cdata && (
                    <div className="p-5 space-y-5 bg-white">

                      {subject.type === 'Project' && (() => {
                        const list: any[] = cdata.projects || cdata.projectList || cdata.mini_projects || Object.values(cdata).find((v: any) => Array.isArray(v)) as any[] || [];
                        return (
                          <div>
                            <div className="flex items-center justify-between mb-5 pb-4 border-b-2 border-purple-100">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center shadow-sm">
                                  <span className="text-white text-lg">📝</span>
                                </div>
                                <div>
                                  <h3 className="text-lg font-bold text-gray-900">Mini Projects</h3>
                                  <p className="text-xs text-gray-500">Hands-on project recommendations for this course</p>
                                </div>
                              </div>
                              <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-bold rounded-full">{list.length} Projects</span>
                            </div>
                            {list.length === 0 ? (
                              <div className="flex flex-col items-center justify-center py-14 text-center">
                                <p className="font-semibold text-gray-700">No Projects Generated Yet</p>
                                <p className="text-sm text-gray-400 mt-1">Generate this subject to see project recommendations.</p>
                              </div>
                            ) : (
                              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {list.map((p: any, i: number) => (
                                  <div key={i} className="bg-white rounded-2xl border border-purple-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden">
                                    <div className="h-1.5 bg-gradient-to-r from-purple-500 to-violet-500" />
                                    <div className="p-4">
                                      <h4 className="font-bold text-gray-900 text-sm leading-snug line-clamp-2 mb-1">{p.title || p.name}</h4>
                                      <span className="inline-block mb-2 px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">Mini Project</span>
                                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">{p.description}</p>
                                    </div>
                                    <div className="px-4 pb-4 pt-2 border-t border-gray-100 flex items-center justify-between">
                                      <span className="flex items-center gap-1.5 text-xs text-green-700 font-semibold bg-green-50 px-2 py-1 rounded-lg">
                                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full" /> Recommended
                                      </span>
                                      <span className="text-xs text-purple-600 font-semibold">#{i + 1}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {subject.type === 'Internship' && (() => {
                        const list: any[] = cdata.internships || cdata.internshipList || Object.values(cdata).find((v: any) => Array.isArray(v)) as any[] || [];
                        const domainColors = [
                          'from-orange-500 to-amber-500',
                          'from-blue-500 to-cyan-500',
                          'from-green-500 to-emerald-500',
                          'from-pink-500 to-rose-500',
                          'from-indigo-500 to-blue-500',
                          'from-teal-500 to-green-500',
                        ];
                        return (
                          <div>
                            <div className="flex items-center justify-between mb-5 pb-4 border-b-2 border-orange-100">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl flex items-center justify-center shadow-sm">
                                  <span className="text-white text-lg">💼</span>
                                </div>
                                <div>
                                  <h3 className="text-lg font-bold text-gray-900">Internship Opportunities</h3>
                                  <p className="text-xs text-gray-500">Industry internship recommendations aligned to this course</p>
                                </div>
                              </div>
                              <span className="px-3 py-1 bg-orange-100 text-orange-700 text-sm font-bold rounded-full">{list.length} Internships</span>
                            </div>
                            {list.length === 0 ? (
                              <div className="flex flex-col items-center justify-center py-14 text-center">
                                <p className="font-semibold text-gray-700">No Internships Generated Yet</p>
                                <p className="text-sm text-gray-400 mt-1">Generate this subject to see internship recommendations.</p>
                              </div>
                            ) : (
                              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {list.map((p: any, i: number) => (
                                  <div key={i} className="bg-white rounded-2xl border border-orange-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden">
                                    <div className={`h-16 bg-gradient-to-r ${domainColors[i % domainColors.length]} flex items-center px-4 gap-3`}>
                                      <div className="min-w-0">
                                        <p className="text-white font-bold text-sm leading-tight truncate">{p.title || p.name}</p>
                                        <p className="text-white/75 text-xs">Internship Opportunity</p>
                                      </div>
                                    </div>
                                    <div className="p-4">
                                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-4">{p.description}</p>
                                    </div>
                                    <div className="px-4 pb-4 pt-2 border-t border-gray-100 flex items-center justify-between">
                                      <span className="flex items-center gap-1.5 text-xs text-blue-700 font-semibold bg-blue-50 px-2 py-1 rounded-lg">
                                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" /> Industry Aligned
                                      </span>
                                      <span className="text-xs text-orange-600 font-semibold">#{i + 1}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {subject.type === 'Lab' && (() => {
                        const list: any[] = cdata.labExperiments || cdata.experiments || cdata.lab_experiments || Object.values(cdata).find((v: any) => Array.isArray(v)) as any[] || [];
                        return list.length > 0 ? (
                          <Section title="Lab Experiments">
                            <div className="space-y-2">
                              {list.map((exp: any, i: number) => (
                                <div key={i} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                                  <span className="w-7 h-7 bg-blue-600 text-white rounded text-xs font-extrabold flex items-center justify-center flex-shrink-0">{exp.no ?? i + 1}</span>
                                  <div>
                                    <p className="text-sm font-semibold text-gray-900">{exp.title}</p>
                                    <p className="text-xs text-gray-600 mt-0.5">{exp.objective}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </Section>
                        ) : null;
                      })()}

                      {isTheoryLike && cdata.objectives?.length > 0 && (
                        <Section title="Course Objectives">
                          <ol className="space-y-2">
                            {cdata.objectives.map((o: string, i: number) => (
                              <li key={i} className="flex items-start gap-3">
                                <span className="w-5 h-5 bg-green-100 text-green-700 text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                                <span className="text-sm text-gray-700 leading-relaxed">{o}</span>
                              </li>
                            ))}
                          </ol>
                        </Section>
                      )}
                      {isTheoryLike && cdata.outcomes?.length > 0 && (
                        <Section title="Course Outcomes (COs) — Bloom's Taxonomy Mapping">
                          <div className="space-y-2">
                            {cdata.outcomes.map((co: any, i: number) => (
                              <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                                <span className="badge bg-primary-100 text-primary-700 font-mono flex-shrink-0">{co.co}</span>
                                <span className="text-sm text-gray-700 flex-1 leading-relaxed">{co.statement}</span>
                                <span className="badge bg-purple-100 text-purple-700 text-xs flex-shrink-0">{co.bloomsLevel}</span>
                              </div>
                            ))}
                          </div>
                        </Section>
                      )}
                      {isTheoryLike && cdata.units?.length > 0 && (
                        <Section title="Unit-wise Syllabus">
                          <div className="space-y-5">
                            {cdata.units.map((unit: any, i: number) => (
                              <div key={i} className="rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                <div className="relative px-4 py-3 flex items-center gap-3"
                                  style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' }}>
                                  <div className="flex-shrink-0 w-9 h-9 bg-white/15 rounded-xl flex flex-col items-center justify-center border border-white/20">
                                    <span className="text-white/70 text-[8px] font-semibold uppercase tracking-wider leading-none">U</span>
                                    <span className="text-white text-sm font-extrabold leading-none">{unit.unitNo}</span>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h3 className="text-white font-bold text-sm leading-snug truncate">{unit.title}</h3>
                                    <div className="flex items-center gap-1 mt-0.5">
                                      <Clock size={11} className="text-indigo-200 flex-shrink-0" />
                                      <span className="text-indigo-200 text-xs">{unit.hours} Hours</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-100 bg-white">
                                  <div className="p-5">
                                    <div className="flex items-center gap-2 mb-4">
                                      <div className="w-7 h-7 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <Hash size={14} className="text-blue-600" />
                                      </div>
                                      <span className="text-sm font-bold text-gray-700 uppercase tracking-wide">Topics</span>
                                      {unit.topics?.length > 0 && (
                                        <span className="ml-auto text-xs bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded-full">{unit.topics.length}</span>
                                      )}
                                    </div>
                                    {unit.topics?.length > 0 ? (
                                      <div className="flex flex-wrap gap-2">
                                        {unit.topics.map((t: string, j: number) => (
                                          <span key={j} className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-sm font-medium px-3 py-1.5 rounded-lg cursor-default transition-colors">
                                            {t}
                                          </span>
                                        ))}
                                      </div>
                                    ) : <p className="text-sm text-gray-400 italic">No topics listed</p>}
                                  </div>

                                  <div className="p-5">
                                    <div className="flex items-center gap-2 mb-4">
                                      <div className="w-7 h-7 bg-violet-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <Layers size={14} className="text-violet-600" />
                                      </div>
                                      <span className="text-sm font-bold text-gray-700 uppercase tracking-wide">Sub-topics</span>
                                      {unit.subtopics?.length > 0 && (
                                        <span className="ml-auto text-xs bg-violet-100 text-violet-700 font-bold px-2 py-0.5 rounded-full">{unit.subtopics.length}</span>
                                      )}
                                    </div>
                                    {unit.subtopics?.length > 0 ? (
                                      <ul className="space-y-2.5">
                                        {unit.subtopics.map((st: string, j: number) => (
                                          <li key={j} className="flex items-start gap-2.5">
                                            <ChevronDown size={14} className="text-violet-500 flex-shrink-0 mt-0.5 -rotate-90" />
                                            <span className="text-sm text-gray-700 leading-relaxed">{st}</span>
                                          </li>
                                        ))}
                                      </ul>
                                    ) : <p className="text-sm text-gray-400 italic">No sub-topics listed</p>}
                                  </div>

                                  <div className="p-5">
                                    <div className="flex items-center gap-2 mb-4">
                                      <div className="w-7 h-7 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                        <Award size={14} className="text-emerald-600" />
                                      </div>
                                      <span className="text-sm font-bold text-gray-700 uppercase tracking-wide">Learning Outcomes</span>
                                      {unit.learningOutcomes?.length > 0 && (
                                        <span className="ml-auto text-xs bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full">{unit.learningOutcomes.length}</span>
                                      )}
                                    </div>
                                    {unit.learningOutcomes?.length > 0 ? (
                                      <div className="space-y-2.5">
                                        {unit.learningOutcomes.map((lo: string, j: number) => (
                                          <div key={j} className="flex items-start gap-2.5 p-2.5 bg-emerald-50 rounded-lg border border-emerald-100">
                                            <CheckCircle size={15} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                                            <span className="text-sm text-emerald-900 leading-relaxed font-medium">{lo}</span>
                                          </div>
                                        ))}
                                      </div>
                                    ) : <p className="text-sm text-gray-400 italic">No outcomes listed</p>}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </Section>
                      )}

                      {isTheoryLike && cdata.assessments && (
                        <Section title="Assessment Strategy">
                          <div className="grid sm:grid-cols-2 gap-4">
                            {cdata.assessments.internal?.length > 0 && (
                              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                                <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-3">Internal Assessment</p>
                                <div className="space-y-2">
                                  {cdata.assessments.internal.map((a: any, i: number) => (
                                    <div key={i} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-0">
                                      <div>
                                        <p className="text-sm font-medium text-gray-800">{a.type}</p>
                                        {a.description && <p className="text-xs text-gray-500">{a.description}</p>}
                                      </div>
                                      <span className="text-sm font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded">{a.marks}M</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                            {cdata.assessments.external && (
                              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                                <p className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-3">End Semester Exam</p>
                                <div className="flex justify-between items-center">
                                  <div>
                                    <p className="text-sm font-medium text-gray-800">End Semester Examination</p>
                                    <p className="text-xs text-gray-500">Duration: {cdata.assessments.external.duration}</p>
                                  </div>
                                  <span className="text-sm font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded">{cdata.assessments.external.marks}M</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </Section>
                      )}

                      {isTheoryLike && cdata.textbooks?.length > 0 && (
                        <Section title="Recommended Textbooks">
                          <ol className="space-y-2.5">
                            {cdata.textbooks.map((b: any, i: number) => (
                              <li key={i} className="flex gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                                <span className="w-6 h-6 bg-primary-600 text-white text-xs font-bold rounded flex items-center justify-center flex-shrink-0">{i + 1}</span>
                                <div>
                                  <p className="text-sm font-semibold text-gray-900">{b.title}</p>
                                  <p className="text-xs text-gray-500 mt-0.5">{b.author} · {b.publisher}{b.year ? ` · ${b.year}` : ''}</p>
                                </div>
                              </li>
                            ))}
                          </ol>
                        </Section>
                      )}

                      {isTheoryLike && cdata.references?.length > 0 && (
                        <Section title="Reference Books">
                          <ol className="space-y-2.5">
                            {cdata.references.map((b: any, i: number) => (
                              <li key={i} className="flex gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                                <span className="w-6 h-6 bg-gray-400 text-white text-xs font-bold rounded flex items-center justify-center flex-shrink-0">{i + 1}</span>
                                <div>
                                  <p className="text-sm font-semibold text-gray-900">{b.title}</p>
                                  <p className="text-xs text-gray-500 mt-0.5">{b.author} · {b.publisher}{b.year ? ` · ${b.year}` : ''}</p>
                                </div>
                              </li>
                            ))}
                          </ol>
                        </Section>
                      )}

                      {isTheoryLike && cdata.labExperiments?.length > 0 && (
                        <Section title="Lab Experiments">
                          <div className="space-y-2">
                            {cdata.labExperiments.map((exp: any, i: number) => (
                              <div key={i} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                                <span className="w-7 h-7 bg-blue-600 text-white rounded text-xs font-extrabold flex items-center justify-center flex-shrink-0">{exp.no}</span>
                                <div>
                                  <p className="text-sm font-semibold text-gray-900">{exp.title}</p>
                                  <p className="text-xs text-gray-600 mt-0.5">{exp.objective}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </Section>
                      )}

                      {isTheoryLike && cdata.certifications?.filter(Boolean).length > 0 && (
                        <Section title="Industry Certifications">
                          <div className="flex flex-wrap gap-2">
                            {cdata.certifications.filter(Boolean).map((c: string, i: number) => (
                              <span key={i} className="badge bg-yellow-100 text-yellow-800 border border-yellow-200">{c}</span>
                            ))}
                          </div>
                        </Section>
                      )}

                      {isTheoryLike && cdata.moocs?.length > 0 && (
                        <Section title="MOOCs / NPTEL / Coursera">
                          <ul className="space-y-2">
                            {cdata.moocs.map((m: any, i: number) => (
                              <li key={i} className="flex items-center gap-2 text-xs text-gray-700">
                                <span className="badge bg-indigo-100 text-indigo-700 flex-shrink-0">{m.platform}</span>
                                <span className="truncate">{m.courseName}</span>
                              </li>
                            ))}
                          </ul>
                        </Section>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {subjects.some(s => s.type === 'Project' || s.type === 'Internship') && (
              <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50/80 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <p className="text-sm font-bold text-gray-700">Projects &amp; Internships</p>
                  <span className="text-xs text-gray-400 italic ml-1">listed in Subject Table, not part of Course Details</span>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {subjects.filter(s => s.type === 'Project' || s.type === 'Internship').map(s => (
                    <div key={s.code} className={`flex items-center gap-3 p-3 rounded-xl border ${s.type === 'Project' ? 'bg-purple-50 border-purple-100' : 'bg-orange-50 border-orange-100'}`}>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{s.name}</p>
                        <p className="text-xs text-gray-500">{s.code} - {s.credits} Credits</p>
                      </div>
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${s.type === 'Project' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'}`}>{s.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PROGRAM OUTCOMES */}
        {activeTab === 'program' && summary && (
          <div className="space-y-5">
            <div className="bg-white rounded-xl border border-gray-200 p-5 border-l-4 border-l-primary-600">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-gray-900">{summary.title}</h3>
                  <p className="text-sm text-gray-500 mt-0.5">{summary.duration} · {summary.totalSemesters} Semesters</p>
                </div>
                <button onClick={() => printSubjectTable(curriculum, subjects)}
                  className="flex items-center gap-1.5 text-xs bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1.5 rounded-lg font-medium">
                  <Printer size={13} /> Print
                </button>
              </div>
              {summary.vision && <p className="text-sm text-gray-600 mt-3 p-3 bg-blue-50 rounded-lg"><strong>Vision:</strong> {summary.vision}</p>}
              {summary.mission && <p className="text-sm text-gray-600 mt-2 p-3 bg-green-50 rounded-lg"><strong>Mission:</strong> {summary.mission}</p>}
            </div>
            <div className="grid md:grid-cols-2 gap-5">
              {summary.pos?.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <h4 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide border-b pb-2">Program Outcomes (POs)</h4>
                  <ol className="space-y-3">
                    {summary.pos.map((po: string, i: number) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="w-6 h-6 bg-primary-100 text-primary-700 text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">PO{i + 1}</span>
                        <span className="text-sm text-gray-700 leading-relaxed">{po}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {summary.peos?.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <h4 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wide border-b pb-2">Program Educational Objectives (PEOs)</h4>
                  <ol className="space-y-3">
                    {summary.peos.map((peo: string, i: number) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="w-6 h-6 bg-green-100 text-green-700 text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">PEO{i + 1}</span>
                        <span className="text-sm text-gray-700 leading-relaxed">{peo}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>
        )}

        {/* INDUSTRY READINESS */}
        {activeTab === 'readiness' && readiness && (
          <div className="space-y-5">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border-2 border-primary-200 p-5 text-center">
                <div className="text-5xl font-extrabold text-primary-600 mb-1">
                  {readiness.overallScore}<span className="text-2xl text-gray-400">/100</span>
                </div>
                <p className="text-sm text-gray-500 font-medium">Industry Readiness Score</p>
                <div className="w-full bg-gray-200 rounded-full h-2.5 mt-3">
                  <div className="bg-primary-600 rounded-full h-2.5 transition-all" style={{ width: `${readiness.overallScore}%` }} />
                </div>
              </div>
              {readiness.accreditationCompliance && (
                <div className="bg-white rounded-xl border border-gray-200 p-5 md:col-span-2">
                  <h4 className="font-semibold text-gray-900 mb-4 text-sm">Accreditation Compliance</h4>
                  <div className="grid grid-cols-3 gap-3">
                    {Object.entries(readiness.accreditationCompliance).map(([k, v]: any) => (
                      <div key={k} className="text-center p-3 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="text-2xl font-extrabold text-gray-900">{v}%</div>
                        <div className="text-xs font-bold text-gray-500 mt-0.5">{k}</div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                          <div className="bg-green-500 rounded-full h-1.5" style={{ width: `${v}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {readiness.futureSkills && (
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h4 className="font-semibold text-gray-900 mb-4 text-sm">Future Skills Coverage</h4>
                <div className="space-y-3">
                  {Object.entries(readiness.futureSkills).map(([skill, pct]: any) => (
                    <div key={skill} className="flex items-center gap-3">
                      <span className="text-sm text-gray-700 w-32 flex-shrink-0 font-medium">{skill}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-2.5">
                        <div className="bg-gradient-to-r from-primary-500 to-purple-500 rounded-full h-2.5 transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-sm font-bold text-gray-700 w-12 text-right">{pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {readiness.careerPaths?.length > 0 && (
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h4 className="font-semibold text-gray-900 mb-4 text-sm">Career Paths</h4>
                <div className="grid md:grid-cols-2 gap-3">
                  {readiness.careerPaths.map((cp: any, i: number) => (
                    <div key={i} className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-gray-900 text-sm">{cp.role}</p>
                        <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded">{cp.relevance}%</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {cp.skills?.map((s: string, j: number) => (
                          <span key={j} className="badge bg-primary-100 text-primary-700 text-xs">{s}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <Modal isOpen={deleteModal} onClose={() => setDeleteModal(false)} title="Delete Curriculum" size="sm">
        <div className="flex items-center gap-3 mb-4 p-3 bg-red-50 rounded-lg">
          <AlertTriangle size={18} className="text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-700">This will permanently delete the curriculum and all generated course details.</p>
        </div>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setDeleteModal(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Delete Permanently</Button>
        </div>
      </Modal>

      <Modal isOpen={backModal} onClose={() => setBackModal(false)} title="Go Back?" size="sm">
        <p className="text-gray-600 text-sm mb-5">Are you sure you want to go back? Your generated content is saved and will not be lost.</p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setBackModal(false)}>Cancel</Button>
          <Button variant="danger" onClick={() => navigate('/academic')}>Yes, Go Back</Button>
        </div>
      </Modal>
    </div>
  );
};

export default AcademicViewPage;
