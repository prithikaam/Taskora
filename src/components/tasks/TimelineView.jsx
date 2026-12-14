import React, { useMemo, useState } from 'react';
import { Flag, Diamond } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { Avatar } from '../common/Avatar';
import {
  formatShortDate,
  getDaysBetween,
  isTaskCompleted,
  isTaskOverdue,
  offsetDateISO,
  todayISO,
} from '../../utils/dateUtils';

const START_OFFSET = -7;

export function TimelineView({ tasks }) {
  const { projects, departments, users, workflows, activeWorkspaceId, setActiveTaskId } =
    useAppData();
  const [windowDays, setWindowDays] = useState(21); // 14 | 21 | 30

  const windowStartISO = offsetDateISO(START_OFFSET);
  const todayStr = todayISO();

  const timelineDays = useMemo(() => {
    return Array.from({ length: windowDays }).map((_, i) => {
      const iso = offsetDateISO(START_OFFSET + i);
      const [y, m, d] = iso.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      return {
        iso,
        dayNum: d,
        weekday: dateObj.toLocaleDateString('en-US', { weekday: 'narrow' }),
        isToday: iso === todayStr,
      };
    });
  }, [windowDays, todayStr]);

  const activeMilestones = useMemo(() => {
    return projects
      .filter((p) => p.workspaceId === activeWorkspaceId && !p.archived)
      .flatMap((p) =>
        (p.milestones || []).map((ms) => ({ ...ms, projectName: p.name }))
      );
  }, [projects, activeWorkspaceId]);

  const sortedTasks = useMemo(
    () => [...tasks].sort((a, b) => (a.startDate || a.dueDate).localeCompare(b.startDate || b.dueDate)),
    [tasks]
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
      {/* Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Schedule & Milestone Timeline</h3>
          <p className="text-xs text-slate-500">
            Visualizing start-to-due task durations and project milestones
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          {[
            { label: '2 Weeks', days: 14 },
            { label: '3 Weeks', days: 21 },
            { label: '1 Month', days: 30 },
          ].map((opt) => (
            <button
              key={opt.days}
              type="button"
              onClick={() => setWindowDays(opt.days)}
              className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                windowDays === opt.days
                  ? 'bg-white text-indigo-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Milestones Strip */}
      {activeMilestones.length > 0 ? (
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 bg-indigo-50/40 px-4 py-2 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-indigo-800">
            <Flag className="h-3.5 w-3.5" /> Project Milestones:
          </span>
          {activeMilestones.map((ms) => (
            <span
              key={ms.id}
              className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700"
            >
              <Diamond className="h-3 w-3 text-violet-600 fill-violet-200" />
              {ms.title} ({formatShortDate(ms.date)})
            </span>
          ))}
        </div>
      ) : null}

      {/* Gantt Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[920px]">
          {/* Days Header */}
          <div className="grid grid-cols-[260px_1fr] border-b border-slate-200 bg-slate-50/90">
            <div className="border-r border-slate-200 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Deliverable
            </div>
            <div
              className="grid"
              style={{ gridTemplateColumns: `repeat(${windowDays}, minmax(28px, 1fr))` }}
            >
              {timelineDays.map((day) => (
                <div
                  key={day.iso}
                  className={`border-r border-slate-100 py-1.5 text-center text-[10px] ${
                    day.isToday ? 'bg-indigo-100/70 font-bold text-indigo-700' : 'text-slate-500'
                  }`}
                >
                  <div>{day.weekday}</div>
                  <div className="tabular-nums">{day.dayNum}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Task Rows */}
          <div className="divide-y divide-slate-100">
            {sortedTasks.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500">
                No tasks to schedule in this view.
              </div>
            ) : (
              sortedTasks.map((task) => {
                const start = task.startDate || task.dueDate || todayStr;
                const end = task.dueDate || start;
                const rawStartIdx = getDaysBetween(windowStartISO, start);
                const rawEndIdx = getDaysBetween(windowStartISO, end);

                const clampedStart = Math.max(0, Math.min(windowDays - 1, rawStartIdx));
                const clampedEnd = Math.max(clampedStart, Math.min(windowDays - 1, rawEndIdx));
                const leftPct = (clampedStart / windowDays) * 100;
                const widthPct = Math.max(((clampedEnd - clampedStart + 1) / windowDays) * 100, 100 / windowDays);

                const dept = departments.find((d) => d.id === task.departmentId);
                const assignee = users.find((u) => u.id === task.assigneeId);
                const overdue = isTaskOverdue(task, workflows);
                const done = isTaskCompleted(task, workflows);

                const barColor = done
                  ? '#059669'
                  : overdue
                  ? '#dc2626'
                  : dept?.color || '#4f46e5';

                return (
                  <div
                    key={task.id}
                    className="grid grid-cols-[260px_1fr] items-center hover:bg-slate-50/70"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveTaskId(task.id)}
                      className="flex items-center justify-between gap-2 border-r border-slate-200 px-4 py-2.5 text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900 hover:text-indigo-700">
                          {task.title}
                        </p>
                        <p className="text-[10px] text-slate-400 tabular-nums">
                          {formatShortDate(start)} → {formatShortDate(end)}
                        </p>
                      </div>
                      {assignee ? (
                        <Avatar name={assignee.name} color={assignee.avatarColor} size="xs" />
                      ) : null}
                    </button>

                    <div className="relative h-10 flex items-center">
                      {/* Vertical day gridlines */}
                      <div
                        className="absolute inset-0 grid pointer-events-none"
                        style={{ gridTemplateColumns: `repeat(${windowDays}, minmax(28px, 1fr))` }}
                      >
                        {timelineDays.map((day) => (
                          <div
                            key={day.iso}
                            className={`border-r border-slate-100 ${
                              day.isToday ? 'bg-indigo-50/50' : ''
                            }`}
                          />
                        ))}
                      </div>

                      {/* Duration Bar */}
                      <button
                        type="button"
                        onClick={() => setActiveTaskId(task.id)}
                        title={`${task.title} (${task.status})`}
                        style={{
                          left: `${leftPct}%`,
                          width: `${widthPct}%`,
                          backgroundColor: barColor,
                        }}
                        className="relative z-10 flex h-6 items-center truncate rounded-md px-2 text-[11px] font-medium text-white shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
                      >
                        <span className="truncate">{task.title}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
