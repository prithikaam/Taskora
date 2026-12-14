import React from 'react';
import { X, Plus, Calendar, Archive, Edit3, Flag } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../common/Avatar';
import { DepartmentBadge, PriorityBadge, StatusBadge } from '../common/Badge';
import { Button } from '../common/Button';
import { formatShortDate, isTaskCompleted } from '../../utils/dateUtils';
import { canCreateProjects } from '../../utils/permissions';

export function ProjectDetailDrawer({ project, onClose, onEdit }) {
  const { user } = useAuth();
  const {
    tasks,
    users,
    teams,
    departments,
    workflows,
    archiveProject,
    openCreateTaskModal,
    setActiveTaskId,
  } = useAppData();

  if (!project) return null;

  const projectTasks = tasks.filter((t) => t.projectId === project.id);
  const completedCount = projectTasks.filter((t) => isTaskCompleted(t, workflows)).length;
  const progress =
    projectTasks.length > 0 ? Math.round((completedCount / projectTasks.length) * 100) : 0;

  const dept = departments.find((d) => d.id === project.departmentId);
  const owner = users.find((u) => u.id === project.ownerId);
  const team = teams.find((tm) => tm.id === project.teamId);
  const members = users.filter((u) => (project.memberIds || []).includes(u.id));
  const canManage = canCreateProjects(user?.role);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <DepartmentBadge department={dept} />
              <PriorityBadge priority={project.priority} />
            </div>
            <h2 className="mt-1.5 truncate text-lg font-bold text-slate-900">{project.name}</h2>
          </div>

          <div className="flex items-center gap-1.5">
            {canManage ? (
              <>
                <Button variant="secondary" size="xs" onClick={() => onEdit(project)}>
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button
                  variant="secondary"
                  size="xs"
                  onClick={() => {
                    archiveProject(project.id, !project.archived);
                    onClose();
                  }}
                >
                  <Archive className="h-3.5 w-3.5" />
                  {project.archived ? 'Restore' : 'Archive'}
                </Button>
              </>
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
          <p className="text-sm text-slate-600">{project.description}</p>

          {/* Progress & Metadata */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Project Completion</span>
              <span className="font-bold text-indigo-700 tabular-nums">
                {progress}% ({completedCount}/{projectTasks.length} tasks)
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs sm:grid-cols-4">
              <div>
                <p className="text-slate-400">Owner</p>
                <p className="mt-0.5 font-semibold text-slate-800">{owner?.name || 'Unassigned'}</p>
              </div>
              <div>
                <p className="text-slate-400">Team</p>
                <p className="mt-0.5 font-semibold text-slate-800">{team?.name || 'Cross-team'}</p>
              </div>
              <div>
                <p className="text-slate-400">Timeline</p>
                <p className="mt-0.5 font-semibold text-slate-800 tabular-nums">
                  {formatShortDate(project.startDate)} – {formatShortDate(project.targetDate)}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Status</p>
                <p className="mt-0.5 font-semibold text-slate-800">{project.status}</p>
              </div>
            </div>
          </div>

          {/* Milestones */}
          {(project.milestones || []).length > 0 ? (
            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Flag className="h-3.5 w-3.5 text-violet-600" /> Milestones
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {project.milestones.map((ms) => (
                  <div
                    key={ms.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-slate-800">{ms.title}</span>
                    <span className="inline-flex items-center gap-1 text-slate-500 tabular-nums">
                      <Calendar className="h-3 w-3" /> {formatShortDate(ms.date)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* Members */}
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Assigned Members ({members.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                >
                  <Avatar name={m.name} color={m.avatarColor} size="xs" />
                  <span className="font-medium text-slate-800">{m.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Project Tasks */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Project Deliverables ({projectTasks.length})
              </h3>
              <Button
                size="xs"
                onClick={() =>
                  openCreateTaskModal({
                    workspaceId: project.workspaceId,
                    departmentId: project.departmentId,
                    projectId: project.id,
                    teamId: project.teamId || '',
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add Task
              </Button>
            </div>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {projectTasks.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-500">
                  No tasks in this project yet.
                </p>
              ) : (
                projectTasks.map((task) => {
                  const assignee = users.find((u) => u.id === task.assigneeId);
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => setActiveTaskId(task.id)}
                      className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-slate-50 cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-900">{task.title}</p>
                        <p className="text-[11px] text-slate-400">
                          {task.id} · Due {formatShortDate(task.dueDate)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <StatusBadge status={task.status} workflows={workflows} />
                        {assignee ? (
                          <Avatar name={assignee.name} color={assignee.avatarColor} size="xs" />
                        ) : null}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
