import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  CheckCircle2,
  Copy,
  Edit3,
  Trash2,
  Plus,
  Paperclip,
  MessageSquare,
  History,
  AlertCircle,
  CheckSquare,
  ListChecks,
  Send,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../common/Button';
import { Avatar } from '../common/Avatar';
import { PriorityBadge, StatusBadge } from '../common/Badge';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { formatRelativeTimestamp, isTaskCompleted, isTaskOverdue } from '../../utils/dateUtils';
import { canDeleteTasks } from '../../utils/permissions';

export function TaskDetailDrawer() {
  const { activeTaskId, tasks } = useAppData();
  const task = useMemo(() => tasks.find((t) => t.id === activeTaskId), [tasks, activeTaskId]);
  if (!task) return null;
  return <TaskDetailContent key={task.id} task={task} />;
}

function TaskDetailContent({ task }) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const {
    setActiveTaskId,
    users,
    teams,
    projects,
    departments,
    workspaces,
    priorities,
    customFields,
    workflows,
    getWorkflowForDepartment,
    updateTask,
    deleteTask,
    duplicateTask,
    openEditTaskModal,
    addTaskComment,
  } = useAppData();

  const [commentText, setCommentText] = useState('');
  const [subtaskInput, setSubtaskInput] = useState('');
  const [checklistInput, setChecklistInput] = useState('');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [editingDesc, setEditingDesc] = useState(false);
  const [descDraft, setDescDraft] = useState(task.description || '');

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === 'Escape') setActiveTaskId(null);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [setActiveTaskId]);

  const creator = users.find((u) => u.id === task.creatorId);
  const department = departments.find((d) => d.id === task.departmentId);
  const workflow = getWorkflowForDepartment(task.departmentId);
  const completedStatus =
    workflow?.statuses?.find((s) => s.category === 'completed')?.label || 'Completed';
  const defaultOpenStatus = workflow?.statuses?.[0]?.label || 'Pending';
  const isCompleted = isTaskCompleted(task, workflows);
  const overdue = isTaskOverdue(task, workflows);

  const completedSubtasks = (task.subtasks || []).filter((s) => s.completed).length;
  const subtaskTotal = (task.subtasks || []).length;

  const handleToggleSubtask = (subId) => {
    const next = (task.subtasks || []).map((s) =>
      s.id === subId ? { ...s, completed: !s.completed } : s
    );
    updateTask(task.id, { subtasks: next }, 'updated a subtask');
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!subtaskInput.trim()) return;
    const next = [
      ...(task.subtasks || []),
      { id: `sub-${Date.now()}`, title: subtaskInput.trim(), completed: false },
    ];
    updateTask(task.id, { subtasks: next }, `added subtask "${subtaskInput.trim()}"`);
    setSubtaskInput('');
  };

  const handleToggleChecklist = (chkId) => {
    const next = (task.checklist || []).map((c) =>
      c.id === chkId ? { ...c, checked: !c.checked } : c
    );
    updateTask(task.id, { checklist: next });
  };

  const handleAddChecklist = (e) => {
    e.preventDefault();
    if (!checklistInput.trim()) return;
    const next = [
      ...(task.checklist || []),
      { id: `chk-${Date.now()}`, text: checklistInput.trim(), checked: false },
    ];
    updateTask(task.id, { checklist: next }, 'added a checklist item');
    setChecklistInput('');
  };

  const handleAttachFile = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const newItems = files.map((file, i) => ({
      id: `att-${Date.now()}-${i}`,
      name: file.name,
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      uploadedBy: user?.name || 'Member',
      uploadedAt: new Date().toISOString().slice(0, 10),
    }));
    updateTask(
      task.id,
      { attachments: [...(task.attachments || []), ...newItems] },
      `attached ${files.length} file(s)`
    );
    addToast({ title: 'Attachment added to task', variant: 'success' });
    e.target.value = '';
  };

  const handleSendComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await addTaskComment(task.id, commentText.trim());
    setCommentText('');
  };

  const allowDelete = canDeleteTasks(user?.role) || task.creatorId === user?.id;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setActiveTaskId(null);
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="flex h-full w-full max-w-4xl flex-col bg-white shadow-2xl">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
              {task.id}
            </span>
            <StatusBadge status={task.status} workflows={workflows} />
            <PriorityBadge priority={task.priority} />
            {overdue ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
                <AlertCircle className="h-3 w-3" /> Overdue
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant={isCompleted ? 'secondary' : 'primary'}
              size="xs"
              onClick={() =>
                updateTask(task.id, { status: isCompleted ? defaultOpenStatus : completedStatus })
              }
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isCompleted ? 'Reopen' : 'Mark Complete'}
            </Button>
            <Button variant="secondary" size="xs" onClick={() => openEditTaskModal(task)}>
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </Button>
            <Button
              variant="secondary"
              size="xs"
              onClick={async () => {
                const copy = await duplicateTask(task.id);
                if (copy) setActiveTaskId(copy.id);
              }}
            >
              <Copy className="h-3.5 w-3.5" />
              Duplicate
            </Button>
            {allowDelete ? (
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setConfirmDeleteOpen(true)}
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            ) : null}
            <button
              type="button"
              onClick={() => setActiveTaskId(null)}
              className="ml-1 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              aria-label="Close task details"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Two-Column Body */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Main Column */}
            <div className="space-y-6 border-b border-slate-200 p-5 lg:col-span-7 lg:border-b-0 lg:border-r sm:p-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 leading-snug">{task.title}</h2>
                <div className="mt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Description
                    </span>
                    {!editingDesc ? (
                      <button
                        type="button"
                        onClick={() => setEditingDesc(true)}
                        className="text-xs font-medium text-indigo-700 hover:underline cursor-pointer"
                      >
                        Edit description
                      </button>
                    ) : null}
                  </div>
                  {editingDesc ? (
                    <div className="mt-1.5 space-y-2">
                      <textarea
                        rows={4}
                        value={descDraft}
                        onChange={(e) => setDescDraft(e.target.value)}
                        className="w-full rounded-lg border border-indigo-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                      />
                      <div className="flex gap-2">
                        <Button
                          size="xs"
                          onClick={() => {
                            updateTask(task.id, { description: descDraft }, 'updated task description');
                            setEditingDesc(false);
                          }}
                        >
                          Save
                        </Button>
                        <Button
                          variant="secondary"
                          size="xs"
                          onClick={() => {
                            setDescDraft(task.description || '');
                            setEditingDesc(false);
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                      {task.description || 'No description provided yet.'}
                    </p>
                  )}
                </div>
              </div>

              {/* Subtasks */}
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
                    <CheckSquare className="h-3.5 w-3.5 text-indigo-600" />
                    Subtasks
                  </h3>
                  {subtaskTotal > 0 ? (
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      {completedSubtasks} / {subtaskTotal} done
                    </span>
                  ) : null}
                </div>
                {subtaskTotal > 0 ? (
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${Math.round((completedSubtasks / subtaskTotal) * 100)}%` }}
                    />
                  </div>
                ) : null}

                <div className="mt-3 space-y-1.5">
                  {(task.subtasks || []).map((sub) => (
                    <div
                      key={sub.id}
                      className="group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50"
                    >
                      <label className="flex flex-1 cursor-pointer items-center gap-2.5 text-sm">
                        <input
                          type="checkbox"
                          checked={sub.completed}
                          onChange={() => handleToggleSubtask(sub.id)}
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span
                          className={
                            sub.completed ? 'line-through text-slate-400 text-xs' : 'text-slate-700 text-xs'
                          }
                        >
                          {sub.title}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateTask(task.id, {
                            subtasks: task.subtasks.filter((s) => s.id !== sub.id),
                          })
                        }
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddSubtask} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={subtaskInput}
                    onChange={(e) => setSubtaskInput(e.target.value)}
                    placeholder="Add a subtask..."
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                  <Button type="submit" variant="secondary" size="xs">
                    <Plus className="h-3.5 w-3.5" /> Add
                  </Button>
                </form>
              </div>

              {/* Checklist */}
              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
                  <ListChecks className="h-3.5 w-3.5 text-violet-600" />
                  Verification Checklist
                </h3>
                <div className="mt-2.5 space-y-1.5">
                  {(task.checklist || []).map((item) => (
                    <div
                      key={item.id}
                      className="group flex items-center justify-between gap-2 rounded-lg px-2 py-1 hover:bg-slate-50"
                    >
                      <label className="flex flex-1 cursor-pointer items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => handleToggleChecklist(item.id)}
                          className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                        />
                        <span
                          className={
                            item.checked ? 'line-through text-slate-400 text-xs' : 'text-slate-700 text-xs'
                          }
                        >
                          {item.text}
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateTask(task.id, {
                            checklist: task.checklist.filter((c) => c.id !== item.id),
                          })
                        }
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleAddChecklist} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={checklistInput}
                    onChange={(e) => setChecklistInput(e.target.value)}
                    placeholder="Add checklist item..."
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                  <Button type="submit" variant="secondary" size="xs">
                    <Plus className="h-3.5 w-3.5" /> Add
                  </Button>
                </form>
              </div>

              {/* Attachments */}
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
                    <Paperclip className="h-3.5 w-3.5 text-slate-500" />
                    Attachments ({(task.attachments || []).length})
                  </h3>
                  <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-indigo-700 hover:underline">
                    <Plus className="h-3.5 w-3.5" /> Upload file
                    <input type="file" multiple className="hidden" onChange={handleAttachFile} />
                  </label>
                </div>
                {(task.attachments || []).length > 0 ? (
                  <div className="mt-2.5 space-y-1.5">
                    {task.attachments.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-800">{att.name}</p>
                          <p className="text-[11px] text-slate-400">
                            {att.size} · Uploaded by {att.uploadedBy} on {att.uploadedAt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateTask(task.id, {
                              attachments: task.attachments.filter((a) => a.id !== att.id),
                            })
                          }
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-400">No files attached yet.</p>
                )}
              </div>

              {/* Comments */}
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
                  <MessageSquare className="h-3.5 w-3.5 text-indigo-600" />
                  Comments ({(task.comments || []).length})
                </h3>
                <div className="mt-3 space-y-3">
                  {(task.comments || []).map((com) => {
                    const author = users.find((u) => u.id === com.authorId);
                    return (
                      <div key={com.id} className="flex items-start gap-2.5">
                        <Avatar
                          name={author?.name || 'User'}
                          color={author?.avatarColor || '#4338ca'}
                          size="sm"
                        />
                        <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900">
                              {author?.name || 'Member'}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {formatRelativeTimestamp(com.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-700">{com.text}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form onSubmit={handleSendComment} className="mt-3 flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write an update or @mention a teammate..."
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                  />
                  <Button type="submit" size="sm">
                    <Send className="h-3.5 w-3.5" />
                    Post
                  </Button>
                </form>
              </div>
            </div>

            {/* Right Metadata & Activity Column */}
            <div className="space-y-5 bg-slate-50/50 p-5 lg:col-span-5 sm:p-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Task Attributes
              </h3>

              <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 text-xs">
                <div className="grid grid-cols-3 items-center gap-2">
                  <span className="font-medium text-slate-500">Status</span>
                  <select
                    value={task.status}
                    onChange={(e) => updateTask(task.id, { status: e.target.value })}
                    className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    {(workflow?.statuses || []).map((st) => (
                      <option key={st.id} value={st.label}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <span className="font-medium text-slate-500">Priority</span>
                  <select
                    value={task.priority}
                    onChange={(e) => updateTask(task.id, { priority: e.target.value })}
                    className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    {priorities.map((pr) => (
                      <option key={pr} value={pr}>
                        {pr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <span className="font-medium text-slate-500">Assignee</span>
                  <select
                    value={task.assigneeId}
                    onChange={(e) => updateTask(task.id, { assigneeId: e.target.value })}
                    className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <span className="font-medium text-slate-500">Team</span>
                  <select
                    value={task.teamId || ''}
                    onChange={(e) => updateTask(task.id, { teamId: e.target.value }, 'updated assigned team')}
                    className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="">No team</option>
                    {teams.map((tm) => (
                      <option key={tm.id} value={tm.id}>
                        {tm.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <span className="font-medium text-slate-500">Department</span>
                  <span className="col-span-2 font-medium text-slate-800">
                    {department?.name || 'General'}
                  </span>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <span className="font-medium text-slate-500">Project</span>
                  <select
                    value={task.projectId || ''}
                    onChange={(e) => updateTask(task.id, { projectId: e.target.value }, 'updated project link')}
                    className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="">Standalone task</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <span className="font-medium text-slate-500">Workspace</span>
                  <span className="col-span-2 text-slate-700">
                    {workspaces.find((w) => w.id === task.workspaceId)?.name || 'Workspace'}
                  </span>
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <span className="font-medium text-slate-500">Start Date</span>
                  <input
                    type="date"
                    value={task.startDate || ''}
                    onChange={(e) => updateTask(task.id, { startDate: e.target.value }, 'updated start date')}
                    className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <span className="font-medium text-slate-500">Due Date</span>
                  <input
                    type="date"
                    value={task.dueDate || ''}
                    onChange={(e) => updateTask(task.id, { dueDate: e.target.value }, 'updated due date')}
                    className="col-span-2 rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-3 items-center gap-2">
                  <span className="font-medium text-slate-500">Creator</span>
                  <div className="col-span-2 flex items-center gap-1.5">
                    {creator ? (
                      <>
                        <Avatar name={creator.name} color={creator.avatarColor} size="xs" />
                        <span className="text-slate-800">{creator.name}</span>
                      </>
                    ) : (
                      'System'
                    )}
                  </div>
                </div>
              </div>

              {/* Custom Fields */}
              {customFields.length > 0 ? (
                <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs">
                  <p className="font-semibold text-slate-700">Custom Fields</p>
                  {customFields.map((cf) => (
                    <div key={cf.id} className="grid grid-cols-3 items-center gap-2">
                      <span className="text-slate-500 truncate">{cf.name}</span>
                      {cf.type === 'select' ? (
                        <select
                          value={task.customFields?.[cf.id] || ''}
                          onChange={(e) =>
                            updateTask(task.id, {
                              customFields: { ...(task.customFields || {}), [cf.id]: e.target.value },
                            })
                          }
                          className="col-span-2 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                        >
                          <option value="">Unset</option>
                          {cf.options.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={cf.type === 'number' ? 'number' : 'text'}
                          value={task.customFields?.[cf.id] || ''}
                          onChange={(e) =>
                            updateTask(task.id, {
                              customFields: { ...(task.customFields || {}), [cf.id]: e.target.value },
                            })
                          }
                          className="col-span-2 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                        />
                      )}
                    </div>
                  ))}
                </div>
              ) : null}

              {/* Tags */}
              {(task.tags || []).length > 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="mb-2 text-xs font-semibold text-slate-700">Tags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {task.tags.map((tg) => (
                      <span
                        key={tg}
                        className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700"
                      >
                        {tg}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Activity Timeline */}
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <History className="h-3.5 w-3.5" />
                  Activity Timeline
                </h3>
                <div className="mt-2.5 space-y-2.5 border-l-2 border-slate-200 pl-3.5">
                  {(task.activity || []).map((act) => {
                    const actor = users.find((u) => u.id === act.actorId);
                    return (
                      <div key={act.id} className="text-xs">
                        <p className="text-slate-700">
                          <span className="font-semibold text-slate-900">{actor?.name || 'System'}</span>{' '}
                          {act.action}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {formatRelativeTimestamp(act.createdAt)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={() => deleteTask(task.id)}
        title={`Delete ${task.id}?`}
        description={`Are you sure you want to permanently delete "${task.title}"? This removes all subtasks, comments, and activity history.`}
        confirmLabel="Delete Task"
      />
    </div>
  );
}
