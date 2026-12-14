import React from 'react';
import { X, Edit3, CheckCircle2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../common/Avatar';
import { DepartmentBadge, PriorityBadge, RoleBadge, StatusBadge } from '../common/Badge';
import { Button } from '../common/Button';
import { isTaskCompleted } from '../../utils/dateUtils';
import { canManageTeams } from '../../utils/permissions';

export function TeamDetailDrawer({ team, onClose, onEdit }) {
  const { user } = useAuth();
  const { users, departments, tasks, workflows, setActiveTaskId } = useAppData();

  if (!team) return null;

  const dept = departments.find((d) => d.id === team.departmentId);
  const leader = users.find((u) => u.id === team.leaderId);
  const members = users.filter((u) => team.memberIds.includes(u.id));
  const teamTasks = tasks.filter((t) => t.teamId === team.id);
  const completedCount = teamTasks.filter((t) => isTaskCompleted(t, workflows)).length;
  const rate = teamTasks.length ? Math.round((completedCount / teamTasks.length) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <DepartmentBadge department={dept} />
            <h2 className="mt-1.5 text-lg font-bold text-slate-900">{team.name}</h2>
          </div>
          <div className="flex items-center gap-2">
            {canManageTeams(user?.role) ? (
              <Button variant="secondary" size="xs" onClick={() => onEdit(team)}>
                <Edit3 className="h-3.5 w-3.5" /> Edit Team
              </Button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <p className="text-sm text-slate-600">{team.description}</p>

          <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-center">
            <div>
              <p className="text-xs text-slate-500">Members</p>
              <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">{members.length}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Assigned Tasks</p>
              <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">{teamTasks.length}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Completion Rate</p>
              <p className="mt-1 text-lg font-bold text-emerald-600 tabular-nums">{rate}%</p>
            </div>
          </div>

          {/* Members Roster */}
          <div>
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Team Roster & Workload
            </h3>
            <div className="space-y-2">
              {members.map((m) => {
                const mTasks = teamTasks.filter((t) => t.assigneeId === m.id);
                const mDone = mTasks.filter((t) => isTaskCompleted(t, workflows)).length;
                const isLead = m.id === leader?.id;

                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar name={m.name} color={m.avatarColor} size="sm" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-900">{m.name}</span>
                          {isLead ? (
                            <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                              Team Lead
                            </span>
                          ) : null}
                          <RoleBadge role={m.role} />
                        </div>
                        <p className="text-[11px] text-slate-500">{m.title}</p>
                      </div>
                    </div>
                    <div className="text-right text-xs">
                      <p className="font-semibold text-slate-800 tabular-nums">{mTasks.length} tasks</p>
                      <p className="inline-flex items-center gap-1 text-[11px] text-emerald-600 tabular-nums">
                        <CheckCircle2 className="h-3 w-3" /> {mDone} done
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Team Activity / Tasks */}
          <div>
            <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Team Activity & Assigned Tasks
            </h3>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {teamTasks.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">No tasks assigned to this team.</p>
              ) : (
                teamTasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => setActiveTaskId(task.id)}
                    className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-slate-50 cursor-pointer"
                  >
                    <span className="truncate text-xs font-medium text-slate-900">{task.title}</span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <PriorityBadge priority={task.priority} />
                      <StatusBadge status={task.status} workflows={workflows} />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
