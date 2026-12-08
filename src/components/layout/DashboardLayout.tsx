import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  Briefcase,
  CheckSquare,
  ClipboardCheck,
  Compass,
  FileText,
  FolderKanban,
  HelpCircle,
  Heart,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Palette,
  PlusCircle,
  Settings,
  Shield,
  Sliders,
  Sparkles,
  Star,
  TrendingUp,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { AvatarRenderer } from '../avatar/AvatarRenderer';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const FREELANCER_NAV: NavItem[] = [
  { to: '/freelancer/dashboard', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
  { to: '/freelancer/onboarding', label: 'Onboarding', icon: <Sparkles className="w-4 h-4" /> },
  { to: '/freelancer/profile', label: 'My Profile', icon: <User className="w-4 h-4" /> },
  { to: '/freelancer/avatar', label: 'My Avatar', icon: <Palette className="w-4 h-4" /> },
  { to: '/freelancer/skills', label: 'My Skills', icon: <CheckSquare className="w-4 h-4" /> },
  { to: '/freelancer/assessments', label: 'My Assessments', icon: <ClipboardCheck className="w-4 h-4" /> },
  { to: '/freelancer/badges', label: 'My Badges', icon: <Award className="w-4 h-4" /> },
  { to: '/freelancer/level', label: 'My Level', icon: <TrendingUp className="w-4 h-4" /> },
  { to: '/freelancer/portfolio', label: 'Portfolio', icon: <Layers className="w-4 h-4" /> },
  { to: '/freelancer/services', label: 'My Services', icon: <Briefcase className="w-4 h-4" /> },
  { to: '/freelancer/projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" /> },
  { to: '/freelancer/proposals', label: 'Proposals', icon: <FileText className="w-4 h-4" /> },
  { to: '/freelancer/messages', label: 'Messages', icon: <MessageSquare className="w-4 h-4" /> },
  { to: '/freelancer/reviews', label: 'Reviews', icon: <Star className="w-4 h-4" /> },
  { to: '/freelancer/notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
  { to: '/freelancer/settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
];

const CLIENT_NAV: NavItem[] = [
  { to: '/client/dashboard', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
  { to: '/client/explore', label: 'Explore Freelancers', icon: <Compass className="w-4 h-4" /> },
  { to: '/client/saved', label: 'Saved Freelancers', icon: <Heart className="w-4 h-4" /> },
  { to: '/client/projects/create', label: 'Post Project', icon: <PlusCircle className="w-4 h-4" /> },
  { to: '/client/projects', label: 'My Projects', icon: <FolderKanban className="w-4 h-4" /> },
  { to: '/client/proposals', label: 'Proposals', icon: <FileText className="w-4 h-4" /> },
  { to: '/client/hired', label: 'Hired Freelancers', icon: <Users className="w-4 h-4" /> },
  { to: '/client/messages', label: 'Messages', icon: <MessageSquare className="w-4 h-4" /> },
  { to: '/client/reviews', label: 'Reviews', icon: <Star className="w-4 h-4" /> },
  { to: '/client/notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
  { to: '/client/settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
];

const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
  { to: '/admin/users', label: 'Users', icon: <Users className="w-4 h-4" /> },
  { to: '/admin/verification', label: 'Identity Verification', icon: <Shield className="w-4 h-4" /> },
  { to: '/admin/avatars', label: 'Avatar Approvals', icon: <Palette className="w-4 h-4" /> },
  { to: '/admin/categories', label: 'Categories & Skills', icon: <Layers className="w-4 h-4" /> },
  { to: '/admin/assessments', label: 'Assessments', icon: <ClipboardCheck className="w-4 h-4" /> },
  { to: '/admin/questions', label: 'Question Bank', icon: <HelpCircle className="w-4 h-4" /> },
  { to: '/admin/badges', label: 'Skill Badges', icon: <Award className="w-4 h-4" /> },
  { to: '/admin/levels', label: 'Freelancer Levels', icon: <TrendingUp className="w-4 h-4" /> },
  { to: '/admin/projects', label: 'Projects', icon: <FolderKanban className="w-4 h-4" /> },
  { to: '/admin/reviews', label: 'Reviews & Reports', icon: <Star className="w-4 h-4" /> },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: <FileText className="w-4 h-4" /> },
  { to: '/admin/settings', label: 'Settings', icon: <Sliders className="w-4 h-4" /> },
];

export const DashboardLayout: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, subtitle, actions, children }) => {
  const { user, avatar, profile, unreadNotifications, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems =
    user?.role === 'admin' ? ADMIN_NAV : user?.role === 'client' ? CLIENT_NAV : FREELANCER_NAV;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E6E8F4]">
      <div className="h-16 px-5 border-b border-[#E6E8F4] flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-[#13112B]">
          <span className="w-6 h-6 rounded-md bg-[#5B4DF0] text-white inline-flex items-center justify-center text-xs font-black">
            v
          </span>
          <span>
            v<span className="text-[#5B4DF0]">You</span>
          </span>
        </Link>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#676B84]">
          {user?.role}
        </span>
      </div>

      <div className="p-4 border-b border-[#E6E8F4] flex items-center gap-3">
        <AvatarRenderer
          config={avatar?.avatarConfig || profile?.avatarConfig}
          size={42}
          roundedClassName="rounded-xl"
          alt={user?.fullName || 'User avatar'}
        />
        <div className="min-w-0">
          <div className="text-sm font-bold text-[#13112B] truncate">{user?.fullName}</div>
          <div className="text-xs text-[#676B84] truncate">@{user?.username}</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Workspace sidebar">
        {navItems.map((item) => {
          const active = location.pathname === item.to;
          const isNotif = item.to.endsWith('/notifications');
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#EEEDFF] text-[#5B4DF0] font-semibold'
                  : 'text-[#676B84] hover:text-[#13112B] hover:bg-[#F7F8FD]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                {item.icon}
                <span className="truncate">{item.label}</span>
              </span>
              {isNotif && unreadNotifications > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-[#5B4DF0] text-white text-[11px] font-semibold tabular-nums">
                  {unreadNotifications}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#E6E8F4] space-y-1">
        <Link
          to="/explore"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[#676B84] hover:text-[#13112B] hover:bg-[#F7F8FD]"
        >
          <Compass className="w-4 h-4" />
          <span>Public Marketplace</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[#DC5353] hover:bg-[#DC5353]/10 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F8FD] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{SidebarContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">{SidebarContent}</div>
          <div
            className="flex-1 bg-black/30"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-[#E6E8F4] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#13112B] hover:bg-[#F7F8FD] cursor-pointer"
              aria-label="Open sidebar"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg font-bold text-[#13112B] truncate">{title}</h1>
              {subtitle && <p className="text-xs text-[#676B84] truncate">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
