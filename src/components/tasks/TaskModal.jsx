import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Trash2, Paperclip, Sparkles, Tag } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { todayISO, offsetDateISO } from '../../utils/dateUtils';

const taskSchema = z.object({
  title: z.string().min(3, 'Task title must be at least 3 characters.'),
  description: z.string().optional(),
  workspaceId: z.string().min(1, 'Workspace is required.'),
  departmentId: z.string().min(1, 'Department or category is required.'),
  projectId: z.string().optional(),
  teamId: z.string().optional(),
  assigneeId: z.string().min(1, 'Assignee is required.'),
  startDate: z.string().min(1, 'Start date is required.'),
  dueDate: z.string().min(1, 'Due date is required.'),
  priority: z.string().min(1, 'Priority is required.'),
  status: z.string().min(1, 'Status is required.'),
});

export function TaskModal() {
  const { user } = useAuth();
  const {
    taskModal,
    closeTaskModal,
    workspaces,
    activeWorkspaceId,
    departments,
    projects,
    teams,
    users,
    priorities,
    tags: availableTags,
    templates,
    customFields,
    getWorkflowForDepartment,
    createTask,
    updateTask,
    addTag,
  } = useAppData();

  const isEdit = Boolean(taskModal.editingTask);

  const [selectedTags, setSelectedTags] = useState([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtask, setNewSubtask] = useState('');
  const [checklist, setChecklist] = useState([]);
  const [newChecklist, setNewChecklist] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [customFieldValues, setCustomFieldValues] = useState({});

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      workspaceId: activeWorkspaceId,
      departmentId: departments[0]?.id || '',
      projectId: '',
      teamId: '',
      assigneeId: user?.id || users[0]?.id || '',
      startDate: todayISO(),
      dueDate: offsetDateISO(3),
      priority: 'Medium',
      status: 'Pending',
    },
  });

  const watchedWorkspace = watch('workspaceId');
  const watchedDept = watch('departmentId');

  const wsDepartments = useMemo(
    () => departments.filter((d) => d.workspaceId === watchedWorkspace),
    [departments, watchedWorkspace]
  );

  const wsProjects = useMemo(
    () => projects.filter((p) => p.workspaceId === watchedWorkspace && !p.archived),
    [projects, watchedWorkspace]
  );

  const wsTeams = useMemo(
    () => teams.filter((t) => t.workspaceId === watchedWorkspace),
    [teams, watchedWorkspace]
  );

  const activeWorkflow = useMemo(
    () => getWorkflowForDepartment(watchedDept),
    [getWorkflowForDepartment, watchedDept]
  );

  useEffect(() => {
    if (!taskModal.open) return;

    const edit = taskModal.editingTask;
    const init = taskModal.initialValues || {};

    if (edit) {
      reset({
        title: edit.title,
        description: edit.description || '',
        workspaceId: edit.workspaceId,
        departmentId: edit.departmentId,
        projectId: edit.projectId || '',
        teamId: edit.teamId || '',
        assigneeId: edit.assigneeId,
        startDate: edit.startDate || todayISO(),
        dueDate: edit.dueDate || offsetDateISO(3),
        priority: edit.priority,
        status: edit.status,
      });
      setSelectedTags(edit.tags || []);
      setSubtasks(edit.subtasks || []);
      setChecklist(edit.checklist || []);
      setAttachments(edit.attachments || []);
      setCustomFieldValues(edit.customFields || {});
    } else {
      const wsId = init.workspaceId || activeWorkspaceId;
      const firstDept =
        init.departmentId ||
        departments.find((d) => d.workspaceId === wsId)?.id ||
        departments[0]?.id ||
        '';
      const wf = getWorkflowForDepartment(firstDept);
      reset({
        title: init.title || '',
        description: init.description || '',
        workspaceId: wsId,
        departmentId: firstDept,
        projectId: init.projectId || '',
        teamId: init.teamId || '',
        assigneeId: init.assigneeId || user?.id || users[0]?.id || '',
        startDate: init.startDate || todayISO(),
        dueDate: init.dueDate || offsetDateISO(3),
        priority: init.priority || 'Medium',
        status: init.status || wf?.statuses?.[0]?.label || 'Pending',
      });
      setSelectedTags(init.tags || []);
      setSubtasks(init.subtasks || []);
      setChecklist(init.checklist || []);
      setAttachments(init.attachments || []);
      setCustomFieldValues(init.customFields || {});
    }
  }, [taskModal, activeWorkspaceId, departments, user, users, reset, getWorkflowForDepartment]);

  const applyTemplate = (templateId) => {
    const tpl = templates.find((t) => t.id === templateId);
    if (!tpl) return;
    const dept = departments.find((d) => d.id === tpl.departmentId);
    if (dept) {
      setValue('workspaceId', dept.workspaceId);
      setValue('departmentId', dept.id);
    }
    setValue('title', tpl.name);
    setValue('description', tpl.description);
    setValue('priority', tpl.defaultPriority);
    setValue('status', tpl.defaultStatus);
    setSelectedTags(tpl.tags || []);
    setSubtasks(
      (tpl.subtasks || []).map((s, idx) => ({
        ...s,
        id: `sub-${Date.now()}-${idx}`,
        completed: false,
      }))
    );
    setChecklist(
      (tpl.checklist || []).map((c, idx) => ({
        ...c,
        id: `chk-${Date.now()}-${idx}`,
        checked: false,
      }))
    );
  };

  const handleFileAttach = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const mapped = files.map((file, idx) => ({
      id: `att-${Date.now()}-${idx}`,
      name: file.name,
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      uploadedBy: user?.name || 'User',
      uploadedAt: todayISO(),
    }));
    setAttachments((prev) => [...prev, ...mapped]);
    e.target.value = '';
  };

  const onSubmit = async (values) => {
    const payload = {
      ...values,
      tags: selectedTags,
      subtasks,
      checklist,
      attachments,
      customFields: customFieldValues,
    };

    if (isEdit) {
      await updateTask(taskModal.editingTask.id, payload, 'edited task details');
    } else {
      await createTask(payload);
    }
    closeTaskModal();
  };

  return (
    <Modal
      open={taskModal.open}
      onClose={closeTaskModal}
      title={isEdit ? `Edit Task · ${taskModal.editingTask.id}` : 'Create New Task'}
      subtitle="Assign work across any department, team, project, or personal workflow."
      size="xl"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={closeTaskModal}>
            Cancel
          </Button>
          <Button size="sm" loading={isSubmitting} onClick={handleSubmit(onSubmit)}>
            {isEdit ? 'Save Changes' : 'Create Task'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Template Selector (Create mode) */}
        {!isEdit && templates.length > 0 ? (
          <div className="flex flex-col gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-indigo-900">
              <Sparkles className="h-4 w-4 text-indigo-600" />
              <span className="font-medium">Start faster from a reusable template:</span>
            </div>
            <select
              defaultValue=""
              onChange={(e) => applyTemplate(e.target.value)}
              className="rounded-lg border border-indigo-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="" disabled>
                Choose workflow template...
              </option>
              {templates.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {/* Title & Description */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">Task Title *</label>
            <input
              type="text"
              {...register('title')}
              placeholder="e.g., Verify vendor safety certificates or Prepare Q1 campaign brief"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
            {errors.title ? <p className="mt-1 text-xs text-red-600">{errors.title.message}</p> : null}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Detailed Description</label>
            <textarea
              rows={3}
              {...register('description')}
              placeholder="Provide scope, deliverables, compliance requirements, or context..."
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        {/* Organization Placement */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-slate-700">Workspace *</label>
            <select
              {...register('workspaceId')}
              onChange={(e) => {
                const wsId = e.target.value;
                setValue('workspaceId', wsId);
                const firstDept = departments.find((d) => d.workspaceId === wsId);
                if (firstDept) {
                  setValue('departmentId', firstDept.id);
                  const wf = getWorkflowForDepartment(firstDept.id);
                  if (wf?.statuses?.[0]) setValue('status', wf.statuses[0].label);
                }
                setValue('projectId', '');
                setValue('teamId', '');
              }}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {workspaces.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Department / Category *</label>
            <select
              {...register('departmentId')}
              onChange={(e) => {
                const deptId = e.target.value;
                setValue('departmentId', deptId);
                const wf = getWorkflowForDepartment(deptId);
                if (wf?.statuses?.[0]) setValue('status', wf.statuses[0].label);
              }}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {(wsDepartments.length > 0 ? wsDepartments : departments).map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Project</label>
            <select
              {...register('projectId')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">No project (Standalone task)</option>
              {wsProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Assigned Team</label>
            <select
              {...register('teamId')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">Individual / No team</option>
              {wsTeams.map((tm) => (
                <option key={tm.id} value={tm.id}>
                  {tm.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Assignment, Dates, Priority, Workflow Status */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="block text-xs font-medium text-slate-700">Assignee *</label>
            <select
              {...register('assigneeId')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Start Date *</label>
            <input
              type="date"
              {...register('startDate')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Due Date *</label>
            <input
              type="date"
              {...register('dueDate')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Priority *</label>
            <select
              {...register('priority')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {priorities.map((pr) => (
                <option key={pr} value={pr}>
                  {pr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Workflow Status *</label>
            <select
              {...register('status')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
            >
              {(activeWorkflow?.statuses || []).map((st) => (
                <option key={st.id} value={st.label}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dynamic Custom Fields */}
        {customFields.length > 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="mb-2.5 text-xs font-semibold text-slate-700">Organization Custom Fields</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {customFields.map((cf) => (
                <div key={cf.id}>
                  <label className="block text-[11px] font-medium text-slate-600">{cf.name}</label>
                  {cf.type === 'select' ? (
                    <select
                      value={customFieldValues[cf.id] || ''}
                      onChange={(e) =>
                        setCustomFieldValues((prev) => ({ ...prev, [cf.id]: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                    >
                      <option value="">Select...</option>
                      {cf.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={cf.type === 'number' ? 'number' : 'text'}
                      value={customFieldValues[cf.id] || ''}
                      onChange={(e) =>
                        setCustomFieldValues((prev) => ({ ...prev, [cf.id]: e.target.value }))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-indigo-500 focus:outline-none"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Tags */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
            <Tag className="h-3.5 w-3.5 text-slate-400" /> Tags
          </label>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {availableTags.map((tg) => {
              const active = selectedTags.includes(tg);
              return (
                <button
                  key={tg}
                  type="button"
                  onClick={() =>
                    setSelectedTags((prev) =>
                      prev.includes(tg) ? prev.filter((x) => x !== tg) : [...prev, tg]
                    )
                  }
                  className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {tg}
                </button>
              );
            })}
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newTagInput.trim()) {
                    e.preventDefault();
                    const t = newTagInput.trim();
                    addTag(t);
                    setSelectedTags((prev) => (prev.includes(t) ? prev : [...prev, t]));
                    setNewTagInput('');
                  }
                }}
                placeholder="+ Custom tag"
                className="h-7 w-28 rounded-md border border-slate-200 px-2 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Subtasks & Checklist side by side */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-xs font-semibold text-slate-800">Subtasks ({subtasks.length})</p>
            <div className="mt-2 flex gap-1.5">
              <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newSubtask.trim()) {
                    e.preventDefault();
                    setSubtasks((p) => [
                      ...p,
                      { id: `sub-${Date.now()}`, title: newSubtask.trim(), completed: false },
                    ]);
                    setNewSubtask('');
                  }
                }}
                placeholder="Add subtask step..."
                className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
              <Button
                variant="secondary"
                size="xs"
                onClick={() => {
                  if (!newSubtask.trim()) return;
                  setSubtasks((p) => [
                    ...p,
                    { id: `sub-${Date.now()}`, title: newSubtask.trim(), completed: false },
                  ]);
                  setNewSubtask('');
                }}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
            <ul className="mt-2 space-y-1 max-h-28 overflow-y-auto">
              {subtasks.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between rounded-md bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                >
                  <span className="truncate">{s.title}</span>
                  <button
                    type="button"
                    onClick={() => setSubtasks((p) => p.filter((x) => x.id !== s.id))}
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-xs font-semibold text-slate-800">Checklist ({checklist.length})</p>
            <div className="mt-2 flex gap-1.5">
              <input
                type="text"
                value={newChecklist}
                onChange={(e) => setNewChecklist(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newChecklist.trim()) {
                    e.preventDefault();
                    setChecklist((p) => [
                      ...p,
                      { id: `chk-${Date.now()}`, text: newChecklist.trim(), checked: false },
                    ]);
                    setNewChecklist('');
                  }
                }}
                placeholder="Add verification check..."
                className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
              <Button
                variant="secondary"
                size="xs"
                onClick={() => {
                  if (!newChecklist.trim()) return;
                  setChecklist((p) => [
                    ...p,
                    { id: `chk-${Date.now()}`, text: newChecklist.trim(), checked: false },
                  ]);
                  setNewChecklist('');
                }}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
            </div>
            <ul className="mt-2 space-y-1 max-h-28 overflow-y-auto">
              {checklist.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between rounded-md bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                >
                  <span className="truncate">{c.text}</span>
                  <button
                    type="button"
                    onClick={() => setChecklist((p) => p.filter((x) => x.id !== c.id))}
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Attachments */}
        <div>
          <label className="block text-xs font-medium text-slate-700">Attachments</label>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <Paperclip className="h-3.5 w-3.5 text-slate-400" />
              Attach Files
              <input type="file" multiple className="hidden" onChange={handleFileAttach} />
            </label>
            {attachments.map((att) => (
              <span
                key={att.id}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
              >
                {att.name} ({att.size})
                <button
                  type="button"
                  onClick={() => setAttachments((p) => p.filter((a) => a.id !== att.id))}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}
