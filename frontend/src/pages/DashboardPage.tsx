import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, ClipboardList, FolderOpen, Download, Plus, ArrowRight,
  TrendingUp, Clock, ChevronRight, Target, BarChart3, Zap, GraduationCap
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { authService, academicService } from '../services';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { formatDate, skillLevelColor } from '../utils/helpers';
import { Curriculum } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

interface Stats {
  totalCurricula: number;
  totalAssessments: number;
  totalProjects: number;
  totalExports: number;
  totalAcademic: number;
  recentCurricula: Curriculum[];
  domainStats: { _id: string; count: number }[];
  skillLevelStats: { _id: string; count: number }[];
}

const StatCard = ({ title, value, icon, color, sub }: { title: string; value: number; icon: React.ReactNode; color: string; sub?: string }) => (
  <div className="card flex items-start gap-4 hover:shadow-md transition-shadow">
    <div className={`p-3 rounded-xl ${color} flex-shrink-0`}>{icon}</div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <p className="text-3xl font-bold text-gray-900 mt-0.5">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  </div>
);

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([authService.getStats(), academicService.getAll({ limit: 1 })])
      .then(([statsRes, academicRes]) => {
        setStats({ ...statsRes.data, totalAcademic: academicRes.data.total || 0 });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good morning' : currentHour < 18 ? 'Good afternoon' : 'Good evening';

  const domainChartData = (stats?.domainStats || []).map(d => ({ name: d._id, value: d.count }));
  const skillChartData = (stats?.skillLevelStats || []).map(d => ({ name: d._id, count: d.count }));

  return (
    <div className="page-container">

      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{greeting}, {user?.fullName?.split(' ')[0]}! 👋</h1>
          <p className="text-gray-500 text-sm mt-1">Here's an overview of your curriculum activity.</p>
        </div>
        <Link to="/curriculum/generate" className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Curriculum
        </Link>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 mb-8">
        <StatCard
          title="Academic Curricula"
          value={stats?.totalAcademic || 0}
          icon={<GraduationCap size={20} className="text-indigo-600" />}
          color="bg-indigo-50"
          sub="University semester programs"
        />
        <StatCard
          title="Course Curricula"
          value={stats?.totalCurricula || 0}
          icon={<BookOpen size={20} className="text-primary-600" />}
          color="bg-primary-50"
          sub="Course curricula generated"
        />
        <StatCard
          title="Assessments"
          value={stats?.totalAssessments || 0}
          icon={<ClipboardList size={20} className="text-purple-600" />}
          color="bg-purple-50"
          sub="Assessment plans created"
        />
        <StatCard
          title="Projects"
          value={stats?.totalProjects || 0}
          icon={<FolderOpen size={20} className="text-blue-600" />}
          color="bg-blue-50"
          sub="Project sets generated"
        />
        <StatCard
          title="Exports"
          value={stats?.totalExports || 0}
          icon={<Download size={20} className="text-green-600" />}
          color="bg-green-50"
          sub="PDF & DOCX downloads"
        />
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">

        {/* Domain Distribution Chart */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-1">Domain Distribution</h2>
          <p className="text-xs text-gray-400 mb-4">Which subject areas your curricula cover</p>
          {domainChartData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-gray-300">
              <BarChart3 size={32} className="mb-2" />
              <p className="text-sm">No data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={domainChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}>
                  {domainChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(val, name) => [val, name]} />
                <Legend iconSize={10} formatter={(value) => <span className="text-xs text-gray-600">{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Skill Level Chart */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-1">Skill Level Breakdown</h2>
          <p className="text-xs text-gray-400 mb-4">Distribution of difficulty levels across your curricula</p>
          {skillChartData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-gray-300">
              <BarChart3 size={32} className="mb-2" />
              <p className="text-sm">No data yet</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={skillChartData} barSize={32}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {skillChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-2">
            {[
              { to: '/curriculum/generate', icon: <Zap size={16} />, label: 'Generate Curriculum', color: 'text-primary-600 bg-primary-50' },
              { to: '/academic/generate', icon: <GraduationCap size={16} />, label: 'Academic Curriculum', color: 'text-indigo-600 bg-indigo-50' },
              { to: '/outcomes', icon: <Target size={16} />, label: 'Learning Outcomes', color: 'text-green-600 bg-green-50' },
              { to: '/assessments', icon: <ClipboardList size={16} />, label: 'Create Assessment', color: 'text-purple-600 bg-purple-50' },
              { to: '/projects', icon: <FolderOpen size={16} />, label: 'Generate Projects', color: 'text-blue-600 bg-blue-50' },
              { to: '/industry', icon: <TrendingUp size={16} />, label: 'Industry Alignment', color: 'text-orange-600 bg-orange-50' },
              { to: '/exports', icon: <Download size={16} />, label: 'Export Center', color: 'text-red-600 bg-red-50' },
            ].map((action) => (
              <Link key={action.to} to={action.to} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-gray-50 transition-colors group">
                <div className={`p-1.5 rounded-lg ${action.color}`}>{action.icon}</div>
                <span className="text-sm font-medium text-gray-700 flex-1">{action.label}</span>
                <ChevronRight size={14} className="text-gray-400 group-hover:text-primary-600 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Summary + Recent */}
      <div className="grid lg:grid-cols-3 gap-6">

        {/* Activity Summary */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Activity Summary</h2>
          <div className="space-y-4">
            {[
              { label: 'Academic Curricula', value: stats?.totalAcademic || 0, color: 'bg-indigo-500', icon: <GraduationCap size={14} className="text-indigo-600" /> },
              { label: 'Course Curricula', value: stats?.totalCurricula || 0, color: 'bg-primary-600', icon: <BookOpen size={14} className="text-primary-600" /> },
              { label: 'Assessment Plans', value: stats?.totalAssessments || 0, color: 'bg-purple-500', icon: <ClipboardList size={14} className="text-purple-600" /> },
              { label: 'Project Sets', value: stats?.totalProjects || 0, color: 'bg-blue-500', icon: <FolderOpen size={14} className="text-blue-600" /> },
              { label: 'Exports Done', value: stats?.totalExports || 0, color: 'bg-green-500', icon: <Download size={14} className="text-green-600" /> },
            ].map((item) => {
              const total = (stats?.totalAcademic || 0) + (stats?.totalCurricula || 0) + (stats?.totalAssessments || 0) + (stats?.totalProjects || 0) + (stats?.totalExports || 0);
              const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      {item.icon}
                      <span className="text-xs text-gray-600">{item.label}</span>
                    </div>
                    <span className="text-xs font-bold text-gray-900">{item.value}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full ${item.color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Curricula */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-semibold text-gray-900">Recent Curricula</h2>
              <p className="text-xs text-gray-400 mt-0.5">Your last 5 generated curricula</p>
            </div>
            <Link to="/history" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {!stats?.recentCurricula?.length ? (
            <div className="text-center py-10">
              <BookOpen size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No curricula yet</p>
              <p className="text-sm text-gray-400 mb-4">Generate your first curriculum to get started</p>
              <Link to="/curriculum/generate" className="btn-primary inline-flex items-center gap-2">
                <Plus size={16} /> Generate Curriculum
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {stats.recentCurricula.map((c) => (
                <Link key={c._id} to={`/curriculum/${c._id}`}
                  className="flex items-center gap-4 p-3 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50 transition-all group">
                  <div className="w-9 h-9 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <BookOpen size={16} className="text-primary-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{c.courseName}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-500 truncate">{c.domain}</span>
                      <span className="text-gray-300">•</span>
                      <span className={`badge text-xs ${skillLevelColor(c.skillLevel)}`}>{c.skillLevel}</span>
                      <span className="text-gray-300">•</span>
                      <span className="text-xs text-gray-400">{c.duration}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400 flex-shrink-0">
                    <Clock size={11} />
                    {formatDate(c.createdAt)}
                  </div>
                  <ChevronRight size={15} className="text-gray-400 group-hover:text-primary-600 flex-shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
