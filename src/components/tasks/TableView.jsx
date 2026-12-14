import React from 'react';
import { ExternalLink } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { isTaskOverdue } from '../../utils/dateUtils';

export function TableView({ tasks }) {
  const {
    users,
    departments,
    projects,
    priorities,
    customFields,
    workflows,
    getWorkflowForDepartment,
    updateTask,
    setActiveTaskId,
  } = useAppData();

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
      <div className="border-b border-slate-200 bg-slate-50/80 px-4 py-2.5 text-xs text-slate-500">
        Spreadsheet Table View — Click any cell to inline-edit Status, Priority, Assignee, Dates, Department, or Custom Fields.
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="border-r border-slate-200 px-3 py-2.5 w-24">ID</th>
              <th className="border-r border-slate-200 px-3 py-2.5 min-w-[240px]">Task Title</th>
              <th className="border-r border-slate-200 px-3 py-2.5 min-w-[150px]">Department</th>
              <th className="border-r border-slate-200 px-3 py-2.5 min-w-[150px]">Status</th>
              <th className="border-r border-slate-200 px-3 py-2.5 min-w-[110px]">Priority</th>
              <th className="border-r border-slate-200 px-3 py-2.5 min-w-[150px]">Assignee</th>
              <th className="border-r border-slate-200 px-3 py-2.5 min-w-[135px]">Due Date</th>
              <th className="border-r border-slate-200 px-3 py-2.5 min-w-[160px]">Project</th>
              {customFields.map((cf) => (
                <th
                  key={cf.id}
                  className="border-r border-slate-200 px-3 py-2.5 min-w-[130px]"
                >
                  {cf.name}
                </th>
              ))}
              <th className="px-3 py-2.5 w-14 text-center">Open</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {tasks.length === 0 ? (
              <tr>
                <td
                  colSpan={9 + customFields.length}
                  className="py-10 text-center text-xs text-slate-500"
                >
                  No tasks match the current filters.
                </td>
              </tr>
            ) : (
              tasks.map((task) => {
                const wf = getWorkflowForDepartment(task.departmentId);
                const overdue = isTaskOverdue(task, workflows);
                return (
                  <tr key={task.id} className="hover:bg-slate-50/80">
                    <td className="border-r border-slate-200 px-3 py-1.5 font-mono text-[11px] text-slate-500">
                      {task.id}
                    </td>
                    <td className="border-r border-slate-200 px-2 py-1">
                      <input
                        type="text"
                        defaultValue={task.title}
                        onBlur={(e) => {
                          const val = e.target.value.trim();
                          if (val && val !== task.title) {
                            updateTask(task.id, { title: val }, 'renamed task inline');
                          }
                        }}
                        className="w-full rounded px-1.5 py-1 text-xs font-medium text-slate-900 focus:bg-indigo-50/40 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                      />
                    </td>
                    <td className="border-r border-slate-200 px-2 py-1">
                      <select
                        value={task.departmentId}
                        onChange={(e) => updateTask(task.id, { departmentId: e.target.value })}
                        className="w-full rounded bg-transparent px-1.5 py-1 text-xs text-slate-700 focus:outline-none"
                      >
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="border-r border-slate-200 px-2 py-1">
                      <select
                        value={task.status}
                        onChange={(e) => updateTask(task.id, { status: e.target.value })}
                        className="w-full rounded bg-transparent px-1.5 py-1 text-xs font-medium text-slate-800 focus:outline-none"
                      >
                        {(wf?.statuses || []).map((st) => (
                          <option key={st.id} value={st.label}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="border-r border-slate-200 px-2 py-1">
                      <select
                        value={task.priority}
                        onChange={(e) => updateTask(task.id, { priority: e.target.value })}
                        className="w-full rounded bg-transparent px-1.5 py-1 text-xs font-medium text-slate-800 focus:outline-none"
                      >
                        {priorities.map((pr) => (
                          <option key={pr} value={pr}>
                            {pr}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="border-r border-slate-200 px-2 py-1">
                      <select
                        value={task.assigneeId}
                        onChange={(e) => updateTask(task.id, { assigneeId: e.target.value })}
                        className="w-full rounded bg-transparent px-1.5 py-1 text-xs text-slate-700 focus:outline-none"
                      >
                        {users.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="border-r border-slate-200 px-2 py-1">
                      <input
                        type="date"
                        value={task.dueDate || ''}
                        onChange={(e) => updateTask(task.id, { dueDate: e.target.value })}
                        className={`w-full rounded bg-transparent px-1.5 py-1 text-xs tabular-nums focus:outline-none ${
                          overdue ? 'font-semibold text-red-600' : 'text-slate-700'
                        }`}
                      />
                    </td>
                    <td className="border-r border-slate-200 px-2 py-1">
                      <select
                        value={task.projectId || ''}
                        onChange={(e) => updateTask(task.id, { projectId: e.target.value })}
                        className="w-full rounded bg-transparent px-1.5 py-1 text-xs text-slate-600 focus:outline-none"
                      >
                        <option value="">Standalone</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    {customFields.map((cf) => (
                      <td key={cf.id} className="border-r border-slate-200 px-2 py-1">
                        {cf.type === 'select' ? (
                          <select
                            value={task.customFields?.[cf.id] || ''}
                            onChange={(e) =>
                              updateTask(task.id, {
                                customFields: {
                                  ...(task.customFields || {}),
                                  [cf.id]: e.target.value,
                                },
                              })
                            }
                            className="w-full rounded bg-transparent px-1 py-1 text-xs text-slate-700 focus:outline-none"
                          >
                            <option value="">—</option>
                            {cf.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={cf.type === 'number' ? 'number' : 'text'}
                            defaultValue={task.customFields?.[cf.id] || ''}
                            onBlur={(e) =>
                              updateTask(task.id, {
                                customFields: {
                                  ...(task.customFields || {}),
                                  [cf.id]: e.target.value,
                                },
                              })
                            }
                            className="w-full rounded px-1.5 py-1 text-xs text-slate-700 focus:bg-indigo-50/40 focus:outline-none"
                          />
                        )}
                      </td>
                    ))}
                    <td className="px-2 py-1 text-center">
                      <button
                        type="button"
                        onClick={() => setActiveTaskId(task.id)}
                        title="Open task detail panel"
                        className="rounded p-1 text-slate-400 hover:bg-indigo-50 hover:text-indigo-700 cursor-pointer"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
