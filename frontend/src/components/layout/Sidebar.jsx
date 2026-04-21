import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  FileText,
  BookOpen,
  MessageSquare,
  Mic,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { useState } from 'react';
import useAppStore from '../../store/useAppStore';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/profile', label: 'Profile', icon: User },
  { path: '/resume', label: 'Resume', icon: FileText },
  { path: '/study-plan', label: 'Study Plan', icon: BookOpen },
  { path: '/practice', label: 'Practice', icon: MessageSquare },
  { path: '/mock-interview', label: 'Mock Interview', icon: Mic },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAppStore();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-screen z-50 flex flex-col transition-all duration-300 ease-out
        ${collapsed ? 'w-[72px]' : 'w-64'}
        bg-surface-200/80 backdrop-blur-xl border-r border-white/[0.06]`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 h-16 border-b border-white/[0.06]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-violet flex items-center justify-center flex-shrink-0">
          <Sparkles size={18} className="text-white" />
        </div>
        {!collapsed && (
          <span className="text-lg font-semibold gradient-text animate-fade-in">
            InterviewAI
          </span>
        )}
      </div>

      {/* Nav Links */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {navItems.map(({ path, label, icon: Icon }) => {
          const isActive = location.pathname === path;
          return (
            <NavLink
              key={path}
              to={path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group
                ${
                  isActive
                    ? 'bg-accent/10 text-accent-light border border-accent/20'
                    : 'text-gray-400 hover:bg-surface-50/50 hover:text-gray-200 border border-transparent'
                }`}
            >
              <Icon
                size={20}
                className={`flex-shrink-0 transition-colors ${
                  isActive ? 'text-accent-light' : 'text-gray-500 group-hover:text-gray-300'
                }`}
              />
              {!collapsed && (
                <span className="text-sm font-medium truncate">{label}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="border-t border-white/[0.06] p-3 space-y-2">
        {!collapsed && currentUser && (
          <div className="px-3 py-2">
            <p className="text-sm font-medium text-gray-300 truncate">{currentUser.name}</p>
            <p className="text-xs text-gray-600 truncate">{currentUser.email}</p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-gray-500
            hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
        >
          <LogOut size={20} className="flex-shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Log Out</span>}
        </button>
      </div>
    </aside>
  );
}
