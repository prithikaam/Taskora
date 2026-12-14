import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UsersRound,
  Layers,
  CheckSquare,
  BarChart3,
  Bell,
  Settings,
  CalendarDays,
  PlusSquare,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  FileText,
  UserCircle2,
  ClipboardList,
  FolderKanban,
  Sparkles,
  X,
} from 'lucide-react';
import { TaskoraLogo } from '../../assets/TaskoraLogo';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { ROLES } from '../../utils/permissions';
import { cn } from '../../utils/cn';

function getRoleNavItems(role, unreadNotifications) {
  if (role === ROLES.ADMIN) {
    return [
      { label: 'Overview', path: '/admin/overview', icon: LayoutDashboard },
      { label: 'User Management', path: '/admin/users', icon: Users },
      { label: 'Team Management', path: '/admin/teams', icon: UsersRound },
      { label: 'All Workspaces', path: '/admin/workspaces', icon: Layers },
      { label: 'All Tasks', path: '/admin/tasks', icon: CheckSquare },
      { label: 'Reports & Analytics', path: '/admin/reports', icon: BarChart3 },
      {
        label: 'Notifications',
        path: '/admin/notifications',
        icon: Bell,
        badge: unreadNotifications || null,
      },
      { label: 'Organization Settings', path: '/admin/settings', icon: Settings },
    ];
  }

  if (role === ROLES.LEADER) {
    return [
      { label: 'Overview', path: '/leader/overview', icon: LayoutDashboard },
      { label: 'My Tasks', path: '/leader/my-tasks', icon: CheckSquare },
      { label: 'Team Tasks', path: '/leader/team-tasks', icon: ClipboardList },
      { label: 'Workspaces', path: '/leader/workspaces', icon: Layers },
      { label: 'Create Task', action: 'create_task', icon: PlusSquare },
      { label: 'Team Members', path: '/leader/members', icon: UsersRound },
      { label: 'Calendar', path: '/leader/calendar', icon: CalendarDays },
      { label: 'Reports', path: '/leader/reports', icon: BarChart3 },
      {
        label: 'Notifications',
        path: '/leader/notifications',
        icon: Bell,
        badge: unreadNotifications || null,
      },
      { label: 'Settings', path: '/leader/settings', icon: Settings },
    ];
  }

  return [
    { label: 'My Overview', path: '/member/overview', icon: LayoutDashboard },
    { label: 'My Tasks', path: '/member/tasks', icon: CheckSquare },
    { label: 'My Calendar', path: '/member/calendar', icon: CalendarDays },
    { label: 'Assigned Work', path: '/member/assigned', icon: ClipboardList },
    {
      label: 'Notifications',
      path: '/member/notifications',
      icon: Bell,
      badge: unreadNotifications || null,
    },
    { label: 'My Profile', path: '/member/profile', icon: UserCircle2 },
    { label: 'Settings', path: '/member/settings', icon: Settings },
  ];
}

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { user } = useAuth();
  const {
    activeWorkspaceId,
    departments,
    projects,
    notifications,
    openCreateTaskModal,
  } = useAppData();
  const navigate = useNavigate();
  const location = useLocation();
  const [deptsOpen, setDeptsOpen] = useState(true);
  const [projectsOpen, setProjectsOpen] = useState(true);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const navItems = getRoleNavItems(user?.role, unreadCount);
  const rolePrefix =
    user?.role === ROLES.ADMIN ? '/admin' : user?.role === ROLES.LEADER ? '/leader' : '/member';
  const tasksBasePath =
    user?.role === ROLES.ADMIN
      ? '/admin/tasks'
      : user?.role === ROLES.LEADER
      ? '/leader/team-tasks'
      : '/member/tasks';

  const workspaceDepts = departments.filter((d) => d.workspaceId === activeWorkspaceId);
  const workspaceProjects = projects.filter(
    (p) => p.workspaceId === activeWorkspaceId && !p.archived
  );

  const sidebarContent = (isMobile = false) => {
    const isCompact = collapsed && !isMobile;

    return (
      <div className="flex h-full flex-col border-r border-slate-200 bg-white">
        {/* Brand Header */}
        <div
          className={cn(
            'flex h-16 shrink-0 items-center border-b border-slate-200 px-3.5',
            isCompact ? 'justify-center' : 'justify-between'
          )}
        >
          <TaskoraLogo collapsed={isCompact} />
          {!isMobile ? (
            <button
              type="button"
              onClick={() => setCollapsed((p) => !p)}
              title={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
              className={cn(
                'hidden lg:flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer',
                isCompact && 'absolute -right-3.5 top-4.5 z-20 bg-white shadow-sm'
              )}
            >
              {isCompact ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Workspace Switcher */}
        <div className="px-3 pt-3 pb-2">
          <WorkspaceSwitcher collapsed={isCompact} />
        </div>

        {/* Primary Role Navigation */}
        <div className="flex-1 overflow-y-auto px-2.5 py-2 space-y-5">
          <nav className="space-y-0.5" aria-label="Main navigation">
            {!isCompact ? (
              <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Main Navigation
              </p>
            ) : null}
            {navItems.map((item) => {
              const Icon = item.icon;
              if (item.action === 'create_task') {
                return (
                  <button
                    key={item.label}
                    type="button"
                    title={isCompact ? item.label : undefined}
                    onClick={() => {
                      openCreateTaskModal();
                      if (isMobile) setMobileOpen(false);
                    }}
                    className={cn(
                      'group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-indigo-700 hover:bg-indigo-50 transition-colors cursor-pointer',
                      isCompact && 'justify-center px-2'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-indigo-600" />
                    {!isCompact ? <span className="truncate">{item.label}</span> : null}
                  </button>
                );
              }

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  title={isCompact ? item.label : undefined}
                  onClick={() => isMobile && setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors',
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900',
                      isCompact && 'justify-center px-2'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isActive ? 'text-indigo-700' : 'text-slate-400 group-hover:text-slate-600'
                        )}
                      />
                      {!isCompact ? (
                        <>
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.badge ? (
                            <span className="rounded-full bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 tabular-nums">
                              {item.badge}
                            </span>
                          ) : null}
                        </>
                      ) : item.badge ? (
                        <span className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-red-600" />
                      ) : null}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Nested Departments & Teams */}
          {!isCompact ? (
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setDeptsOpen((p) => !p)}
                className="flex w-full items-center justify-between px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <span>Departments</span>
                <ChevronDown
                  className={cn('h-3 w-3 transition-transform', !deptsOpen && '-rotate-90')}
                />
              </button>
              {deptsOpen ? (
                <div className="space-y-0.5">
                  {workspaceDepts.map((dept) => {
                    const isDeptActive = location.search.includes(`dept=${dept.id}`);
                    return (
                      <button
                        key={dept.id}
                        type="button"
                        onClick={() => {
                          navigate(`${tasksBasePath}?dept=${dept.id}`);
                          if (isMobile) setMobileOpen(false);
                        }}
                        className={cn(
                          'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                          isDeptActive
                            ? 'bg-slate-100 text-slate-900 font-semibold'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        )}
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: dept.color }}
                        />
                        <span className="truncate">{dept.name}</span>
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Nested Active Projects */}
          {!isCompact ? (
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setProjectsOpen((p) => !p)}
                className="flex w-full items-center justify-between px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <span>Active Projects</span>
                <ChevronDown
                  className={cn('h-3 w-3 transition-transform', !projectsOpen && '-rotate-90')}
                />
              </button>
              {projectsOpen ? (
                <div className="space-y-0.5">
                  {workspaceProjects.slice(0, 6).map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => {
                        navigate(`${tasksBasePath}?project=${proj.id}`);
                        if (isMobile) setMobileOpen(false);
                      }}
                      className={cn(
                        'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                        location.search.includes(`project=${proj.id}`)
                          ? 'bg-slate-100 text-slate-900 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      )}
                    >
                      <FolderKanban className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{proj.name}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Personal Tasks & Templates Quick Links */}
          <div className="space-y-0.5 border-t border-slate-100 pt-3">
            {!isCompact ? (
              <p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Productivity
              </p>
            ) : null}
            <NavLink
              to={`${rolePrefix}/personal`}
              title={isCompact ? 'Personal Tasks' : undefined}
              onClick={() => isMobile && setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900',
                  isCompact && 'justify-center px-2'
                )
              }
            >
              <Sparkles className="h-4 w-4 shrink-0 text-violet-500" />
              {!isCompact ? <span>Personal Tasks</span> : null}
            </NavLink>
            <NavLink
              to={`${rolePrefix}/templates`}
              title={isCompact ? 'Templates' : undefined}
              onClick={() => isMobile && setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors',
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900',
                  isCompact && 'justify-center px-2'
                )
              }
            >
              <FileText className="h-4 w-4 shrink-0 text-slate-400" />
              {!isCompact ? <span>Templates</span> : null}
            </NavLink>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'relative hidden lg:block shrink-0 transition-all duration-200',
          collapsed ? 'w-[72px]' : 'w-[264px]'
        )}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] bg-white shadow-2xl">
            {sidebarContent(true)}
          </div>
        </div>
      ) : null}
    </>
  );
}
