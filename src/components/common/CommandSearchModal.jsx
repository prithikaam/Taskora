import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, CheckSquare, FolderKanban, Users, Building2, X, ArrowRight } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { PriorityBadge, StatusBadge } from './Badge';
import { Avatar } from './Avatar';

export function CommandSearchModal() {
  const {
    commandSearchOpen,
    setCommandSearchOpen,
    tasks,
    projects,
    teams,
    users,
    departments,
    workflows,
    setActiveTaskId,
  } = useAppData();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && commandSearchOpen) {
        setCommandSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandSearchOpen, setCommandSearchOpen]);

  useEffect(() => {
    if (commandSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [commandSearchOpen]);

  const rolePrefix = user?.role === 'admin' ? '/admin' : user?.role === 'leader' ? '/leader' : '/member';

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchText = (text) => !q || (text || '').toLowerCase().includes(q);

    return {
      tasks: tasks
        .filter((t) => matchText(t.title) || matchText(t.description) || matchText(t.id))
        .slice(0, 6),
      projects: projects
        .filter((p) => !p.archived && (matchText(p.name) || matchText(p.description)))
        .slice(0, 4),
      teams: teams.filter((tm) => matchText(tm.name) || matchText(tm.description)).slice(0, 4),
      users: users.filter((u) => matchText(u.name) || matchText(u.title) || matchText(u.email)).slice(0, 4),
      departments: departments.filter((d) => matchText(d.name)).slice(0, 4),
    };
  }, [query, tasks, projects, teams, users, departments]);

  if (!commandSearchOpen) return null;

  const hasAny =
    results.tasks.length +
      results.projects.length +
      results.teams.length +
      results.users.length +
      results.departments.length >
    0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/45 px-4 pt-16 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setCommandSearchOpen(false);
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, projects, teams, team members, or departments..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setCommandSearchOpen(false)}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-3 space-y-4">
          {!hasAny ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No matching records found for "{query}".
            </div>
          ) : null}

          {results.tasks.length > 0 ? (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Tasks
              </p>
              <div className="space-y-1">
                {results.tasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => {
                      setActiveTaskId(task.id);
                      setCommandSearchOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <CheckSquare className="h-4 w-4 shrink-0 text-indigo-600" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">{task.title}</p>
                        <p className="text-xs text-slate-500">
                          {task.id} · Due {task.dueDate}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <PriorityBadge priority={task.priority} />
                      <StatusBadge status={task.status} workflows={workflows} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {results.projects.length > 0 ? (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Projects
              </p>
              <div className="space-y-1">
                {results.projects.map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => {
                      navigate(`${rolePrefix}/workspaces?project=${proj.id}`);
                      setCommandSearchOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FolderKanban className="h-4 w-4 shrink-0 text-violet-600" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">{proj.name}</p>
                        <p className="truncate text-xs text-slate-500">{proj.description}</p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {results.teams.length > 0 ? (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Teams
              </p>
              <div className="space-y-1">
                {results.teams.map((tm) => (
                  <button
                    key={tm.id}
                    type="button"
                    onClick={() => {
                      navigate(user?.role === 'admin' ? '/admin/teams' : user?.role === 'leader' ? '/leader/members' : '/member/assigned');
                      setCommandSearchOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Users className="h-4 w-4 shrink-0 text-sky-600" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">{tm.name}</p>
                        <p className="truncate text-xs text-slate-500">{tm.memberIds.length} members</p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {results.users.length > 0 ? (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                People
              </p>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {results.users.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      navigate(user?.role === 'admin' ? '/admin/users' : `${rolePrefix}/tasks`);
                      setCommandSearchOpen(false);
                    }}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-slate-50 cursor-pointer"
                  >
                    <Avatar name={u.name} color={u.avatarColor} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{u.name}</p>
                      <p className="truncate text-xs text-slate-500">{u.title}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {results.departments.length > 0 ? (
            <div>
              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Departments & Categories
              </p>
              <div className="flex flex-wrap gap-1.5 px-2">
                {results.departments.map((dept) => (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => {
                      navigate(`${rolePrefix}/${user?.role === 'admin' ? 'tasks' : user?.role === 'leader' ? 'team-tasks' : 'tasks'}?dept=${dept.id}`);
                      setCommandSearchOpen(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 cursor-pointer"
                  >
                    <Building2 className="h-3.5 w-3.5" style={{ color: dept.color }} />
                    {dept.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-2 text-[11px] text-slate-500">
          <span>Search across tasks, projects, teams, members, and departments</span>
          <span className="font-mono">ESC to close</span>
        </div>
      </div>
    </div>
  );
}
