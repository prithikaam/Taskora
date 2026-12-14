import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, AlertCircle } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { Button } from '../common/Button';
import { PriorityBadge, StatusBadge } from '../common/Badge';
import { Avatar } from '../common/Avatar';
import {
  getMonthDaysGrid,
  isTaskCompleted,
  isTaskOverdue,
  toLocalISO,
  todayISO,
} from '../../utils/dateUtils';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarView({ tasks }) {
  const { users, workflows, setActiveTaskId, openCreateTaskModal } = useAppData();
  const [mode, setMode] = useState('month'); // month | week | day
  const [cursorDate, setCursorDate] = useState(() => new Date());

  const todayStr = todayISO();

  const shiftDate = (dir) => {
    const next = new Date(cursorDate);
    if (mode === 'month') next.setMonth(next.getMonth() + dir);
    else if (mode === 'week') next.setDate(next.getDate() + dir * 7);
    else next.setDate(next.getDate() + dir);
    setCursorDate(next);
  };

  const tasksByDate = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      const key = t.dueDate || todayStr;
      if (!map[key]) map[key] = [];
      map[key].push(t);
    });
    return map;
  }, [tasks, todayStr]);

  const monthCells = useMemo(
    () => getMonthDaysGrid(cursorDate.getFullYear(), cursorDate.getMonth()),
    [cursorDate]
  );

  const weekDays = useMemo(() => {
    const start = new Date(cursorDate);
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      return { date: d, iso: toLocalISO(d) };
    });
  }, [cursorDate]);

  const cursorISO = toLocalISO(cursorDate);
  const headerTitle =
    mode === 'month'
      ? cursorDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : mode === 'week'
      ? `Week of ${weekDays[0].date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })} – ${weekDays[6].date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
      : cursorDate.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        });

  const renderTaskPill = (task, compact = true) => {
    const overdue = isTaskOverdue(task, workflows);
    const done = isTaskCompleted(task, workflows);
    const assignee = users.find((u) => u.id === task.assigneeId);

    return (
      <button
        key={task.id}
        type="button"
        onClick={() => setActiveTaskId(task.id)}
        className={`flex w-full items-center justify-between gap-1.5 rounded-md border px-2 py-1 text-left text-[11px] transition-colors cursor-pointer ${
          done
            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
            : overdue
            ? 'border-red-200 bg-red-50 text-red-800'
            : 'border-indigo-200/80 bg-indigo-50/60 text-slate-800 hover:bg-indigo-100/70'
        }`}
      >
        <span className="truncate font-medium">
          {overdue ? '! ' : ''}
          {task.title}
        </span>
        {!compact && assignee ? (
          <Avatar name={assignee.name} color={assignee.avatarColor} size="xs" />
        ) : null}
      </button>
    );
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
      {/* Calendar Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="xs" onClick={() => shiftDate(-1)} aria-label="Previous">
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <Button variant="secondary" size="xs" onClick={() => setCursorDate(new Date())}>
            Today
          </Button>
          <Button variant="secondary" size="xs" onClick={() => shiftDate(1)} aria-label="Next">
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
          <h3 className="ml-2 text-sm font-semibold text-slate-900">{headerTitle}</h3>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
          {['month', 'week', 'day'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-md px-3 py-1 font-medium capitalize transition-colors cursor-pointer ${
                mode === m ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Month View */}
      {mode === 'month' ? (
        <div>
          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/80 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-2">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
            {monthCells.map((cell) => {
              const dayTasks = tasksByDate[cell.iso] || [];
              const isToday = cell.iso === todayStr;
              return (
                <div
                  key={cell.iso}
                  className={`group min-h-[112px] p-1.5 sm:p-2 ${
                    cell.inMonth ? 'bg-white' : 'bg-slate-50/60 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                        isToday ? 'bg-indigo-700 text-white' : 'text-slate-700'
                      }`}
                    >
                      {cell.date.getDate()}
                    </span>
                    <button
                      type="button"
                      onClick={() => openCreateTaskModal({ dueDate: cell.iso, startDate: cell.iso })}
                      title={`Add task due ${cell.iso}`}
                      className="opacity-0 group-hover:opacity-100 rounded p-0.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="space-y-1">
                    {dayTasks.slice(0, 3).map((t) => renderTaskPill(t, true))}
                    {dayTasks.length > 3 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setCursorDate(cell.date);
                          setMode('day');
                        }}
                        className="w-full text-left px-1 text-[10px] font-semibold text-indigo-700 hover:underline cursor-pointer"
                      >
                        +{dayTasks.length - 3} more
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Week View */}
      {mode === 'week' ? (
        <div className="grid grid-cols-1 divide-y divide-slate-200 md:grid-cols-7 md:divide-x md:divide-y-0">
          {weekDays.map((day) => {
            const dayTasks = tasksByDate[day.iso] || [];
            const isToday = day.iso === todayStr;
            return (
              <div key={day.iso} className="min-h-[340px] p-3">
                <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-slate-400">
                      {day.date.toLocaleDateString('en-US', { weekday: 'short' })}
                    </p>
                    <p
                      className={`text-sm font-bold tabular-nums ${
                        isToday ? 'text-indigo-700' : 'text-slate-900'
                      }`}
                    >
                      {day.date.getDate()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCreateTaskModal({ dueDate: day.iso, startDate: day.iso })}
                    className="rounded-md p-1 text-slate-400 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="space-y-1.5">
                  {dayTasks.length === 0 ? (
                    <p className="text-[11px] text-slate-400">No tasks</p>
                  ) : (
                    dayTasks.map((t) => renderTaskPill(t, false))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Day View */}
      {mode === 'day' ? (
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              {(tasksByDate[cursorISO] || []).length} deliverable(s) scheduled
            </span>
            <Button
              size="xs"
              onClick={() => openCreateTaskModal({ dueDate: cursorISO, startDate: cursorISO })}
            >
              <Plus className="h-3.5 w-3.5" /> Add Task for This Day
            </Button>
          </div>
          {(tasksByDate[cursorISO] || []).length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">
              No tasks scheduled for this date.
            </p>
          ) : (
            <div className="space-y-2">
              {(tasksByDate[cursorISO] || []).map((task) => {
                const assignee = users.find((u) => u.id === task.assigneeId);
                const overdue = isTaskOverdue(task, workflows);
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => setActiveTaskId(task.id)}
                    className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 text-left hover:border-indigo-300 hover:bg-slate-50 cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-slate-400">{task.id}</span>
                        {overdue ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600">
                            <AlertCircle className="h-3.5 w-3.5" /> Overdue
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 font-semibold text-sm text-slate-900">{task.title}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <PriorityBadge priority={task.priority} />
                      <StatusBadge status={task.status} workflows={workflows} />
                      {assignee ? (
                        <Avatar name={assignee.name} color={assignee.avatarColor} size="sm" />
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
