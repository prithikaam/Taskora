import React, { useState } from 'react';
import { FileText, Plus, Sparkles, CheckSquare } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { DepartmentBadge, PriorityBadge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export function TemplatesPage() {
  const { templates, departments, openCreateTaskModal, createTemplate } = useAppData();
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [departmentId, setDepartmentId] = useState(departments[0]?.id || 'dept-hr');
  const [description, setDescription] = useState('');
  const [defaultPriority, setDefaultPriority] = useState('Medium');
  const [subtaskLines, setSubtaskLines] = useState('');

  const handleUseTemplate = (tpl) => {
    const dept = departments.find((d) => d.id === tpl.departmentId);
    openCreateTaskModal({
      workspaceId: dept?.workspaceId,
      departmentId: tpl.departmentId,
      title: tpl.name,
      description: tpl.description,
      priority: tpl.defaultPriority,
      status: tpl.defaultStatus,
      tags: tpl.tags || [],
      subtasks: (tpl.subtasks || []).map((s, i) => ({
        ...s,
        id: `sub-${Date.now()}-${i}`,
        completed: false,
      })),
      checklist: (tpl.checklist || []).map((c, i) => ({
        ...c,
        id: `chk-${Date.now()}-${i}`,
        checked: false,
      })),
    });
  };

  const handleCreateTemplate = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const subs = subtaskLines
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((title, idx) => ({ id: `ts-${Date.now()}-${idx}`, title, completed: false }));
    createTemplate({
      name: name.trim(),
      departmentId,
      description: description.trim(),
      defaultPriority,
      defaultStatus: 'Pending',
      tags: [],
      subtasks: subs,
      checklist: [],
    });
    setName('');
    setDescription('');
    setSubtaskLines('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Productivity' }, { label: 'Reusable Templates' }]}
        title="Workflow & Task Templates"
        description="Standardize recurring departmental processes across HR, Marketing, Finance, Operations, and Education."
        actions={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> Create Template
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {templates.map((tpl) => {
          const dept = departments.find((d) => d.id === tpl.departmentId);
          return (
            <div
              key={tpl.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <DepartmentBadge department={dept} />
                  <PriorityBadge priority={tpl.defaultPriority} />
                </div>
                <h3 className="mt-3 flex items-center gap-2 text-base font-semibold text-slate-900">
                  <FileText className="h-4 w-4 text-indigo-600" />
                  {tpl.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{tpl.description}</p>

                {(tpl.subtasks || []).length > 0 ? (
                  <div className="mt-3 space-y-1 rounded-lg bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Included Subtasks ({tpl.subtasks.length})
                    </p>
                    {tpl.subtasks.slice(0, 3).map((s) => (
                      <p key={s.id} className="flex items-center gap-1.5 text-xs text-slate-600">
                        <CheckSquare className="h-3 w-3 text-indigo-500" />
                        {s.title}
                      </p>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-[11px] text-slate-400">
                  Initial status: <strong>{tpl.defaultStatus}</strong>
                </span>
                <Button size="xs" onClick={() => handleUseTemplate(tpl)}>
                  <Sparkles className="h-3.5 w-3.5" /> Use Template
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Reusable Template"
        subtitle="Save predefined subtasks and department settings for repeated workflows."
        size="md"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleCreateTemplate}>
              Save Template
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateTemplate} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700">Template Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Quarterly Faculty Course Audit"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">Department</label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">Default Priority</label>
              <select
                value={defaultPriority}
                onChange={(e) => setDefaultPriority(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Subtask Steps (one per line)
            </label>
            <textarea
              rows={4}
              value={subtaskLines}
              onChange={(e) => setSubtaskLines(e.target.value)}
              placeholder="Collect syllabus updates&#10;Verify assessment rubrics&#10;Publish final schedule"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
