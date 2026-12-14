import React from 'react';
import { CalendarClock, AlertCircle, ArrowUpRight } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { formatShortDate, isTaskCompleted, isTaskOverdue } from '../../utils/dateUtils';
import { PriorityBadge, StatusBadge } from '../common/Badge';
import { Avatar } from '../common/Avatar';

export function UpcomingDeadlinesWidget({ tasks, title = 'Upcoming & Overdue Deadlines', maxItems = 6 }) {
  const { users, departments, workflows, setActiveTaskId } = useAppData();

  const sorted = [...tasks]
    .filter((t) => !isTaskCompleted(t, workflows))
    .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'))
    .slice(0, maxItems);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-indigo-600" />
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        </div>
        <span className="text-xs font-medium text-slate-400 tabular-nums">{sorted.length} active</span>
      </div>

      {sorted.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500">No pending deadlines in this scope.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {sorted.map((task) => {
            const overdue = isTaskOverdue(task, workflows);
            const assignee = users.find((u) => u.id === task.assigneeId);
            const dept = departments.find((d) => d.id === task.departmentId);

            return (
              <button
                key={task.id}
                type="button"
                onClick={() => setActiveTaskId(task.id)}
                className="group flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:bg-slate-50/80 px-2 -mx-2 rounded-lg cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-xs font-semibold text-slate-900 group-hover:text-indigo-700">
                      {task.title}
                    </p>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span>{dept?.name || 'General'}</span>
                    <span>·</span>
                    <span
                      className={
                        overdue
                          ? 'inline-flex items-center gap-1 font-semibold text-red-600'
                          : 'text-slate-500'
                      }
                    >
                      {overdue ? <AlertCircle className="h-3 w-3" /> : null}
                      {overdue ? `Overdue (${formatShortDate(task.dueDate)})` : `Due ${formatShortDate(task.dueDate)}`}
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} workflows={workflows} className="hidden sm:inline-flex" />
                  {assignee ? (
                    <Avatar name={assignee.name} color={assignee.avatarColor} size="xs" />
                  ) : null}
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-indigo-600" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
