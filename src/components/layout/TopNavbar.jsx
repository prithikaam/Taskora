import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Plus,
  HelpCircle,
  LogOut,
  Settings,
  UserCircle2,
  ShieldCheck,
  ChevronDown,
  Keyboard,
  Webhook,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { NotificationPopover } from '../notifications/NotificationPopover';
import { Avatar } from '../common/Avatar';
import { RoleBadge } from '../common/Badge';
import { Button } from '../common/Button';
import { ROLE_HOME_PATHS } from '../../utils/permissions';
import { IS_AUTH_MOCK_MODE, IS_MOCK_MODE } from '../../services/apiClient';

export function TopNavbar({ onOpenMobileMenu }) {
  const { user, logout, switchDemoAccount } = useAuth();
  const { activeWorkspace, users, openCreateTaskModal, setCommandSearchOpen } = useAppData();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const profileRef = useRef(null);
  const helpRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (helpRef.current && !helpRef.current.contains(e.target)) setHelpOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const rolePrefix = user?.role === 'admin' ? '/admin' : user?.role === 'leader' ? '/leader' : '/member';
  const demoUsers = [
    users.find((u) => u.role === 'admin'),
    users.find((u) => u.role === 'leader'),
    users.find((u) => u.role === 'member'),
  ].filter(Boolean);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
      {/* Left: Mobile Drawer Button & Search */}
      <div className="flex flex-1 items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setCommandSearchOpen(true)}
          className="flex h-9 w-full max-w-md items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/80 px-3 text-left text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-white cursor-pointer"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">Search tasks, projects, teams, people...</span>
          </span>
          <kbd className="hidden sm:inline-flex items-center rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400">
            Ctrl K
          </kbd>
        </button>

        {/* Active Workspace Pill (Desktop) */}
        <div className="hidden xl:flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: activeWorkspace?.color || '#4338ca' }}
          />
          <span className="font-medium text-slate-700">{activeWorkspace?.name}</span>
        </div>
      </div>

      {/* Right: Quick Create, Notifications, Help, Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <Button
          size="sm"
          onClick={() => openCreateTaskModal()}
          className="px-2.5 sm:px-3"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Quick Create</span>
        </Button>

        <NotificationPopover />

        {/* Help & Support */}
        <div ref={helpRef} className="relative hidden sm:block">
          <button
            type="button"
            onClick={() => setHelpOpen((p) => !p)}
            aria-label="Help and support"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          {helpOpen ? (
            <div className="absolute right-0 z-50 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
              <p className="text-xs font-semibold text-slate-900">TASKORA Help & Shortcuts</p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Universal task governance across HR, Marketing, Finance, Ops, Education, and IT.
              </p>
              <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <Keyboard className="h-3.5 w-3.5 text-slate-400" /> Global Search
                  </span>
                  <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px]">
                    Ctrl + K
                  </kbd>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-1.5">
                    <Webhook className="h-3.5 w-3.5 text-slate-400" /> Backend Mode
                  </span>
                  <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                    {IS_AUTH_MOCK_MODE
                      ? 'Demo Auth'
                      : IS_MOCK_MODE
                        ? 'JWT Auth / Demo Data'
                        : 'JWT + Live API'}
                  </span>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* User Profile & Role Switcher Menu */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((p) => !p)}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white py-1 pl-1.5 pr-2 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            <Avatar name={user?.name} color={user?.avatarColor} size="sm" />
            <div className="hidden md:block text-left leading-tight">
              <p className="text-xs font-semibold text-slate-900">{user?.name}</p>
              <p className="text-[10px] text-slate-500">{user?.title}</p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {profileOpen ? (
            <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
              <div className="border-b border-slate-100 px-3.5 py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
                  <RoleBadge role={user?.role} />
                </div>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
              </div>

              {/* Demo Role Switcher for reviewing all 3 role dashboards */}
              {IS_AUTH_MOCK_MODE ? (
                <div className="border-b border-slate-100 bg-slate-50/70 px-3 py-2.5">
                  <p className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <ShieldCheck className="h-3 w-3 text-indigo-600" /> Switch Role Preview
                  </p>
                  <div className="space-y-1">
                    {demoUsers.map((du) => {
                      const active = du.id === user?.id;
                      return (
                        <button
                          key={du.id}
                          type="button"
                          onClick={() => {
                            switchDemoAccount(du);
                            navigate(ROLE_HOME_PATHS[du.role]);
                            setProfileOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-indigo-100/80 font-semibold text-indigo-800'
                              : 'text-slate-700 hover:bg-white'
                          }`}
                        >
                          <span className="truncate">{du.name}</span>
                          <RoleBadge role={du.role} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="p-1.5 space-y-0.5">
                {user?.role === 'member' ? (
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/member/profile');
                      setProfileOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <UserCircle2 className="h-3.5 w-3.5 text-slate-400" />
                    My Profile
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    navigate(`${rolePrefix}/settings`);
                    setProfileOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <Settings className="h-3.5 w-3.5 text-slate-400" />
                  Settings
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setProfileOpen(false);
                    await logout();
                    navigate('/login');
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
