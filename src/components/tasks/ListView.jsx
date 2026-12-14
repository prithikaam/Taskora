import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Layers,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../common/Avatar';
import { DepartmentBadge, PriorityBadge, StatusBadge } from '../common/Badge';
import { Button } from '../common/Button';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EmptyState } from '../common/EmptyState';
import { formatShortDate, isTaskCompleted, isTaskOverdue } from '../../utils/dateUtils';
import { canDeleteTasks } from '../../utils/permissions';

const PAGE_SIZE = 10;

export function ListView({ tasks, onCreateTask }) {
  const { user } = useAuth();
  const {
    users,
    departments,
    projects,
    workflows,
    priorities,
    setActiveTaskId,
    updateTask,
    getWorkflowForDepartment,
    bulkUpdateTasks,
    bulkDeleteTasks,
  } = useAppData();

  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  const totalPages = Math.max(1, Math.ceil(tasks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pageTasks = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return tasks.slice(start, start + PAGE_SIZE);
  }, [tasks, safePage]);

  const allOnPageSelected =
    pageTasks.length > 0 && pageTasks.every((t) => selectedIds.includes(t.id));

  const toggleSelectAll = () => {
    if (allOnPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageTasks.some((t) => t.id === id)));
    } else {
      const merged = new Set([...selectedIds, ...pageTasks.map((t) => t.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={Layers}
        title="No matching tasks"
        description="No tasks match your active search or filter criteria. Adjust filters or create a new task."
        actionLabel="Create Task"
        onAction={onCreateTask}
      />
    );
  }

  return (
    <div className="space-y-3">
      {/* Bulk Selection Action Bar */}
      {selectedIds.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2.5">
          <span className="text-xs font-semibold text-indigo-900">
            {selectedIds.length} task(s) selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <select
              defaultValue=""
              onChange={(e) => {
                if (!e.target.value) return;
                bulkUpdateTasks(selectedIds, { status: e.target.value });
                setSelectedIds([]);
                e.target.value = '';
              }}
              className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              <option value="" disabled>
                Bulk Status...
              </option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <select
              defaultValue=""
              onChange={(e) => {
                if (!e.target.value) return;
                bulkUpdateTasks(selectedIds, { priority: e.target.value });
                setSelectedIds([]);
                e.target.value = '';
              }}
              className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              <option value="" disabled>
                Bulk Priority...
              </option>
              {priorities.map((pr) => (
                <option key={pr} value={pr}>
                  {pr}
                </option>
              ))}
            </select>

            {canDeleteTasks(user?.role) ? (
              <Button variant="danger" size="xs" onClick={() => setConfirmBulkDelete(true)}>
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            ) : null}

            <Button variant="ghost" size="xs" onClick={() => setSelectedIds([])}>
              Clear
            </Button>
          </div>
        </div>
      ) : null}

      {/* Data Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allOnPageSelected}
                    onChange={toggleSelectAll}
                    aria-label="Select all tasks on page"
                    className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
                  />
                </th>
                <th className="px-3 py-3">Task</th>
                <th className="px-3 py-3">Assignee</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Priority</th>
                <th className="px-3 py-3">Due Date</th>
                <th className="px-3 py-3">Department / Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pageTasks.map((task) => {
                const assignee = users.find((u) => u.id === task.assigneeId);
                const dept = departments.find((d) => d.id === task.departmentId);
                const project = projects.find((p) => p.id === task.projectId);
                const wf = getWorkflowForDepartment(task.departmentId);
                const completedLabel =
                  wf?.statuses?.find((s) => s.category === 'completed')?.label || 'Completed';
                const openLabel = wf?.statuses?.[0]?.label || 'Pending';
                const done = isTaskCompleted(task, workflows);
                const overdue = isTaskOverdue(task, workflows);
                const checked = selectedIds.includes(task.id);

                return (
                  <tr
                    key={task.id}
                    className={`transition-colors hover:bg-slate-50/90 ${
                      checked ? 'bg-indigo-50/30' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleOne(task.id)}
                        aria-label={`Select ${task.title}`}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateTask(task.id, { status: done ? openLabel : completedLabel })
                          }
                          title={done ? 'Reopen task' : 'Mark completed'}
                          className={`mt-0.5 shrink-0 cursor-pointer ${
                            done ? 'text-emerald-600' : 'text-slate-300 hover:text-indigo-600'
                          }`}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTaskId(task.id)}
                          className="min-w-0 text-left cursor-pointer group"
                        >
                          <p
                            className={`font-semibold text-slate-900 group-hover:text-indigo-700 ${
                              done ? 'line-through text-slate-400' : ''
                            }`}
                          >
                            {task.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            <span className="font-mono">{task.id}</span>
                            {project ? ` · ${project.name}` : ''}
                            {task.subtasks?.length
                              ? ` · ${task.subtasks.filter((s) => s.completed).length}/${
                                  task.subtasks.length
                                } subtasks`
                              : ''}
                          </p>
                        </button>
                      </div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      {assignee ? (
                        <div className="flex items-center gap-2">
                          <Avatar name={assignee.name} color={assignee.avatarColor} size="xs" />
                          <span className="text-slate-700 font-medium">{assignee.name}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">Unassigned</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={task.status} workflows={workflows} />
                    </td>
                    <td className="px-3 py-3">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                      <span
                        className={
                          overdue
                            ? 'inline-flex items-center gap-1 font-semibold text-red-600'
                            : 'text-slate-600'
                        }
                      >
                        {overdue ? <AlertCircle className="h-3.5 w-3.5" /> : null}
                        {formatShortDate(task.dueDate)}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <DepartmentBadge department={dept} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-500">
          <span className="tabular-nums">
            Page {safePage} of {totalPages} ({tasks.length} tasks)
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="xs"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </Button>
            <Button
              variant="secondary"
              size="xs"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmBulkDelete}
        onClose={() => setConfirmBulkDelete(false)}
        onConfirm={() => {
          bulkDeleteTasks(selectedIds);
          setSelectedIds([]);
        }}
        title={`Delete ${selectedIds.length} selected tasks?`}
        description="This permanently removes all selected tasks and cannot be undone."
        confirmLabel="Delete Selected"
      />
    </div>
  );
}
