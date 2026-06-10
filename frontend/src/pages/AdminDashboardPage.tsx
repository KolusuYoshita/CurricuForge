import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, BookOpen, Download, ClipboardList, BarChart3, Shield } from 'lucide-react';
import { adminService } from '../services';
import StatCard from '../components/ui/StatCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { formatDate, formatDateTime } from '../utils/helpers';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';

const AdminDashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'analytics'>('overview');
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [dashRes, usersRes, analyticsRes] = await Promise.all([
          adminService.getDashboard(),
          adminService.getUsers(),
          adminService.getAnalytics(),
        ]);
        setData(dashRes.data);
        setUsers(usersRes.data.users || []);
        setAnalytics(analyticsRes.data);
      } catch {}
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  const handleDeleteUser = async () => {
    if (!deleteUserId) return;
    try {
      await adminService.deleteUser(deleteUserId);
      setUsers(users.filter((u) => u._id !== deleteUserId));
      setDeleteUserId(null);
      toast.success('User deleted');
    } catch { toast.error('Delete failed'); }
  };

  const handleRoleChange = async (userId: string, role: string) => {
    try {
      await adminService.updateUserRole(userId, role);
      setUsers(users.map((u) => (u._id === userId ? { ...u, role } : u)));
      toast.success('Role updated');
    } catch { toast.error('Update failed'); }
  };

  if (loading) return <LoadingSpinner text="Loading admin dashboard..." />;

  const stats = data?.stats || {};
  const domainData = data?.domainStats?.map((d: any) => ({ name: d._id, count: d.count })) || [];
  const growthData = data?.userGrowth?.map((g: any) => ({ month: g._id, users: g.count })) || [];

  return (
    <div className="page-container">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-yellow-100 rounded-xl">
          <Shield size={24} className="text-yellow-600" />
        </div>
        <div>
          <h1 className="section-header">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm">Platform-wide analytics and user management.</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard title="Total Users" value={stats.totalUsers || 0} icon={<Users size={20} className="text-blue-600" />} color="bg-blue-50" />
        <StatCard title="Curricula" value={stats.totalCurricula || 0} icon={<BookOpen size={20} className="text-primary-600" />} color="bg-primary-50" />
        <StatCard title="Assessments" value={stats.totalAssessments || 0} icon={<ClipboardList size={20} className="text-purple-600" />} color="bg-purple-50" />
        <StatCard title="Projects" value={stats.totalProjects || 0} icon={<BarChart3 size={20} className="text-green-600" />} color="bg-green-50" />
        <StatCard title="Exports" value={stats.totalExports || 0} icon={<Download size={20} className="text-orange-600" />} color="bg-orange-50" />
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex gap-1">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'users', label: `Users (${users.length})` },
            { id: 'analytics', label: 'Analytics' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-6">
          {domainData.length > 0 && (
            <div className="card">
              <h2 className="font-semibold text-gray-900 mb-4">Top Domains</h2>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={domainData.slice(0, 6)}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {growthData.length > 0 && (
            <div className="card">
              <h2 className="font-semibold text-gray-900 mb-4">User Growth</h2>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={growthData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="users" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="card lg:col-span-2">
            <h2 className="font-semibold text-gray-900 mb-4">Recent Activity</h2>
            <div className="space-y-2">
              {data?.recentActivities?.slice(0, 10).map((act: any, i: number) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl text-sm">
                  <span className="w-2 h-2 bg-primary-600 rounded-full flex-shrink-0" />
                  <span className="text-gray-600 flex-1">{act.userId?.fullName || 'Unknown'}</span>
                  <span className="badge bg-gray-100 text-gray-600">{act.action}</span>
                  <span className="text-xs text-gray-400">{formatDateTime(act.timestamp)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Name</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Role</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Joined</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 text-xs font-bold">
                          {user.fullName?.charAt(0)}
                        </div>
                        <span className="font-medium text-gray-900">{user.fullName}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-600">{user.email}</td>
                    <td className="py-3 px-4">
                      <select
                        className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white"
                        value={user.role}
                        onChange={(e) => handleRoleChange(user._id, e.target.value)}
                      >
                        <option value="educator">Educator</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-gray-400 text-xs">{formatDate(user.createdAt)}</td>
                    <td className="py-3 px-4">
                      <Button variant="danger" size="sm" onClick={() => setDeleteUserId(user._id)}>
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && analytics && (
        <div className="grid lg:grid-cols-2 gap-6">
          {analytics.topCourses?.length > 0 && (
            <div className="card">
              <h2 className="font-semibold text-gray-900 mb-4">Top Courses</h2>
              <div className="space-y-2">
                {analytics.topCourses.slice(0, 8).map((c: any, i: number) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs text-gray-400 w-4">{i + 1}</span>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-600 rounded-full"
                        style={{ width: `${(c.count / analytics.topCourses[0].count) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-600 w-40 truncate">{c._id}</span>
                    <span className="text-xs font-bold text-gray-900">{c.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {analytics.skillLevelStats?.length > 0 && (
            <div className="card">
              <h2 className="font-semibold text-gray-900 mb-4">Skill Level Distribution</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart
                  data={analytics.skillLevelStats.map((s: any) => ({ level: s._id, count: s.count }))}
                >
                  <XAxis dataKey="level" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      <Modal isOpen={!!deleteUserId} onClose={() => setDeleteUserId(null)} title="Delete User" size="sm">
        <p className="text-gray-500 text-sm mb-5">This will permanently delete the user and all their data.</p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setDeleteUserId(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDeleteUser}>Delete User</Button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminDashboardPage;
