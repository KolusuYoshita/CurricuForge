import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, ClipboardList, FolderOpen, BarChart3,
  Download, History, Settings, LogOut, ChevronLeft, ChevronRight,
  User, Shield, Target, Menu, X, GraduationCap, Bell, HelpCircle,
  ChevronDown, Lock, Search
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const navItems = [
  { to: '/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { to: '/academic', icon: <GraduationCap size={18} />, label: 'Academic Curriculum' },
  { to: '/curriculum/generate', icon: <BookOpen size={18} />, label: 'Course Generator' },
  { to: '/outcomes', icon: <Target size={18} />, label: 'Learning Outcomes' },
  { to: '/assessments', icon: <ClipboardList size={18} />, label: 'Assessments' },
  { to: '/projects', icon: <FolderOpen size={18} />, label: 'Projects' },
  { to: '/industry', icon: <BarChart3 size={18} />, label: 'Industry Alignment' },
  { to: '/history', icon: <History size={18} />, label: 'Curriculum History' },
  { to: '/exports', icon: <Download size={18} />, label: 'Export Center' },
];

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/academic': 'Academic Curriculum',
  '/academic/generate': 'Academic Curriculum Generator',
  '/curriculum/generate': 'Course Generator',
  '/outcomes': 'Learning Outcomes',
  '/assessments': 'Assessments',
  '/projects': 'Projects',
  '/industry': 'Industry Alignment',
  '/history': 'Curriculum History',
  '/exports': 'Export Center',
  '/profile': 'My Profile',
  '/settings': 'Settings',
  '/admin': 'Admin Dashboard',
};

function getPageTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  const key = Object.keys(PAGE_TITLES).find(k => k !== '/' && pathname.startsWith(k));
  return key ? PAGE_TITLES[key] : 'CurricuForge';
}

/* ── Profile Dropdown ── */
const ProfileDropdown: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const go = (path: string) => { navigate(path); onClose(); };

  const handleLogout = async () => {
    onClose();
    await logout();
    navigate('/login');
  };

  const initials = user?.fullName
    ?.split(' ')
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'U';

  return (
    <div
      ref={ref}
      className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden"
      style={{ animation: 'dropdownIn 0.15s ease' }}
    >
      <div className="px-4 py-4 bg-gradient-to-br from-primary-50 to-indigo-50 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-gray-900 truncate">{user?.fullName}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            <span className="inline-block mt-1 text-[10px] font-semibold uppercase tracking-wide bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full capitalize">
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      <div className="py-1.5">
        {[
          { icon: <User size={15} />, label: 'My Profile', action: () => go('/profile') },
          { icon: <Settings size={15} />, label: 'Account Settings', action: () => go('/settings') },
          { icon: <Lock size={15} />, label: 'Security', action: () => go('/profile') },
        ].map(item => (
          <button
            key={item.label}
            onClick={item.action}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition-colors text-left"
          >
            <span className="text-gray-400">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </div>

      <div className="border-t border-gray-100 py-1.5">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors text-left"
        >
          <LogOut size={15} />
          Sign Out
        </button>
      </div>
    </div>
  );
};

/* ── App Layout ── */
const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const pageTitle = getPageTitle(location.pathname);

  const initials = user?.fullName
    ?.split(' ')
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'U';

  const Sidebar = ({ mobile = false }) => (
    <aside className={`${mobile ? 'fixed inset-y-0 left-0 z-50' : 'relative'} flex flex-col bg-gray-900 text-white transition-all duration-300 ${collapsed && !mobile ? 'w-16' : 'w-64'}`}>
      <div className="flex items-center gap-3 px-4 py-[18px] border-b border-gray-800">
        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <BookOpen size={16} className="text-white" />
        </div>
        {(!collapsed || mobile) && (
          <span className="font-bold text-base tracking-tight">CurricuForge</span>
        )}
        {mobile && (
          <button onClick={() => setMobileOpen(false)} className="ml-auto text-gray-400 hover:text-white">
            <X size={18} />
          </button>
        )}
      </div>

      <nav className="flex-1 py-3 overflow-y-auto space-y-0.5 px-2">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => mobile && setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`
            }
          >
            <span className="flex-shrink-0">{item.icon}</span>
            {(!collapsed || mobile) && <span className="truncate">{item.label}</span>}
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <NavLink
            to="/admin"
            onClick={() => mobile && setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium mt-2 pt-3 border-t border-gray-800 transition-colors ${
                isActive ? 'bg-primary-600 text-white' : 'text-yellow-400 hover:text-white hover:bg-gray-800'
              }`
            }
          >
            <Shield size={18} className="flex-shrink-0" />
            {(!collapsed || mobile) && <span>Admin Dashboard</span>}
          </NavLink>
        )}
      </nav>

      <div className="border-t border-gray-800 p-3 space-y-0.5">
        <NavLink to="/profile" className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 text-sm">
          <User size={18} className="flex-shrink-0" />
          {(!collapsed || mobile) && <span>Profile</span>}
        </NavLink>
        <NavLink to="/settings" className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 text-sm">
          <Settings size={18} className="flex-shrink-0" />
          {(!collapsed || mobile) && <span>Settings</span>}
        </NavLink>
        <button
          onClick={async () => { await logout(); navigate('/login'); }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-gray-800 text-sm"
        >
          <LogOut size={18} className="flex-shrink-0" />
          {(!collapsed || mobile) && <span>Logout</span>}
        </button>
      </div>

      {!mobile && (
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-[72px] bg-gray-700 text-white rounded-full p-1 hover:bg-gray-600 z-10 shadow"
        >
          {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
        </button>
      )}
    </aside>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <style>{`
        @keyframes dropdownIn {
          from { opacity: 0; transform: translateY(-6px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)   scale(1); }
        }
      `}</style>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setMobileOpen(false)} />
      )}
      {mobileOpen && <div className="lg:hidden"><Sidebar mobile /></div>}
      <div className="hidden lg:flex"><Sidebar /></div>

      <div className="flex-1 flex flex-col overflow-hidden">

        <header className="h-[72px] bg-white border-b border-gray-200 px-6 flex items-center gap-4 flex-shrink-0 z-30">

          <button onClick={() => setMobileOpen(true)} className="lg:hidden text-gray-400 hover:text-gray-700 flex-shrink-0">
            <Menu size={22} />
          </button>

          <div className="flex-shrink-0 min-w-0">
            <h1 className="text-base font-bold text-gray-900 leading-tight truncate">{pageTitle}</h1>
            <p className="text-xs text-gray-400 leading-tight hidden sm:block">CurricuForge Platform</p>
          </div>

          <div className="flex-1 flex justify-center px-4 max-w-md mx-auto w-full hidden md:flex">
            <div className={`flex items-center gap-2.5 w-full h-9 px-3.5 rounded-xl border transition-all bg-gray-50 ${
              searchFocused ? 'border-primary-400 bg-white ring-2 ring-primary-100' : 'border-gray-200 hover:border-gray-300'
            }`}>
              <Search size={15} className="text-gray-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search curricula, assessments…"
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                className="flex-1 text-sm bg-transparent outline-none text-gray-700 placeholder-gray-400 min-w-0"
              />
              <kbd className="hidden sm:flex text-[10px] text-gray-400 bg-gray-100 border border-gray-200 rounded px-1.5 py-0.5 font-mono">⌘K</kbd>
            </div>
          </div>

          <div className="flex items-center gap-1 flex-shrink-0 ml-auto">

            <button className="relative w-9 h-9 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
            </button>

            <button className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
              <HelpCircle size={18} />
            </button>

            <div className="w-px h-6 bg-gray-200 mx-1" />

            <div className="relative">
              <button
                onClick={() => setDropdownOpen(o => !o)}
                className={`flex items-center gap-2.5 pl-1 pr-3 py-1.5 rounded-xl transition-all hover:bg-gray-100 ${dropdownOpen ? 'bg-gray-100' : ''}`}
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {initials}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-semibold text-gray-800 leading-tight">{user?.fullName?.split(' ')[0]}</p>
                  <p className="text-[11px] text-gray-400 leading-tight capitalize">{user?.role}</p>
                </div>
                <ChevronDown size={14} className={`text-gray-400 transition-transform hidden sm:block ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {dropdownOpen && <ProfileDropdown onClose={() => setDropdownOpen(false)} />}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
