import React, { useState } from 'react';
import {
  Workflow,
  Plus,
  Trash2,
  Sliders,
  Tag,
  RotateCcw,
  Webhook,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { IS_MOCK_MODE } from '../../services/apiClient';

export function OrganizationSettingsPage() {
  const {
    workflows,
    departments,
    customFields,
    priorities,
    tags,
    createWorkflow,
    updateWorkflow,
    addCustomField,
    deleteCustomField,
    addPriority,
    addTag,
    resetDemoData,
  } = useAppData();

  const [newWfName, setNewWfName] = useState('');
  const [newWfStatuses, setNewWfStatuses] = useState('Intake, Review, Approved, Completed');
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState('text');
  const [newFieldOptions, setNewFieldOptions] = useState('');
  const [newPriority, setNewPriority] = useState('');
  const [newTag, setNewTag] = useState('');
  const [newStageInputs, setNewStageInputs] = useState({});
  const [confirmReset, setConfirmReset] = useState(false);

  const handleCreateWorkflow = (e) => {
    e.preventDefault();
    if (!newWfName.trim()) return;
    const labels = newWfStatuses
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const mappedStatuses = labels.map((label, idx) => ({
      id: `st-${Date.now()}-${idx}`,
      label,
      category: idx === 0 ? 'pending' : idx === labels.length - 1 ? 'completed' : 'in_progress',
      color: idx === 0 ? '#64748b' : idx === labels.length - 1 ? '#059669' : '#4f46e5',
    }));
    createWorkflow({ name: newWfName.trim(), statuses: mappedStatuses });
    setNewWfName('');
  };

  const handleAddStageToWorkflow = (wf) => {
    const label = (newStageInputs[wf.id] || '').trim();
    if (!label) return;
    const nextStatuses = [
      ...wf.statuses,
      { id: `st-${Date.now()}`, label, category: 'in_progress', color: '#7c3aed' },
    ];
    updateWorkflow(wf.id, { statuses: nextStatuses });
    setNewStageInputs((p) => ({ ...p, [wf.id]: '' }));
  };

  const handleCreateCustomField = (e) => {
    e.preventDefault();
    if (!newFieldName.trim()) return;
    addCustomField({
      name: newFieldName.trim(),
      type: newFieldType,
      options:
        newFieldType === 'select'
          ? newFieldOptions
              .split(',')
              .map((o) => o.trim())
              .filter(Boolean)
          : [],
    });
    setNewFieldName('');
    setNewFieldOptions('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Admin' }, { label: 'Organization Settings' }]}
        title="Organization Settings & Workflow Studio"
        description="Configure custom department workflows, statuses, priorities, tags, custom fields, and n8n API connectivity."
      />

      {/* Configurable Workflows */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <Workflow className="h-4 w-4 text-indigo-600" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Configurable Department Workflows
            </h2>
            <p className="text-xs text-slate-500">
              Tailor status pipelines per department (HR, Marketing, Finance, Operations, Education, or custom).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {workflows.map((wf) => (
            <div key={wf.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-900">{wf.name}</h3>
                <span className="text-[11px] text-slate-400">
                  {departments.filter((d) => d.workflowId === wf.id).map((d) => d.name).join(', ') ||
                    (wf.isDefault ? 'Default Fallback' : 'Available')}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {wf.statuses.map((st, idx) => (
                  <span
                    key={st.id}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: st.color }} />
                    {idx > 0 ? '→ ' : ''}
                    {st.label}
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newStageInputs[wf.id] || ''}
                  onChange={(e) => setNewStageInputs((p) => ({ ...p, [wf.id]: e.target.value }))}
                  placeholder="Add custom status stage..."
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <Button variant="secondary" size="xs" onClick={() => handleAddStageToWorkflow(wf)}>
                  <Plus className="h-3.5 w-3.5" /> Add Stage
                </Button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleCreateWorkflow}
          className="grid grid-cols-1 gap-3 rounded-xl border border-dashed border-slate-300 p-4 sm:grid-cols-3"
        >
          <input
            type="text"
            value={newWfName}
            onChange={(e) => setNewWfName(e.target.value)}
            placeholder="New workflow name (e.g., Legal Contract Review)"
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
          />
          <input
            type="text"
            value={newWfStatuses}
            onChange={(e) => setNewWfStatuses(e.target.value)}
            placeholder="Comma-separated stages"
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs"
          />
          <Button type="submit" size="sm">
            <Plus className="h-3.5 w-3.5" /> Create Workflow Pipeline
          </Button>
        </form>
      </section>

      {/* Custom Fields & Priority/Tags */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Custom Fields */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-violet-600" />
            <h2 className="text-sm font-semibold text-slate-900">Custom Task Fields</h2>
          </div>

          <div className="space-y-2">
            {customFields.map((cf) => (
              <div
                key={cf.id}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-800">{cf.name}</p>
                  <p className="text-[11px] text-slate-500">
                    Type: {cf.type}
                    {cf.options?.length ? ` · Options: ${cf.options.join(', ')}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteCustomField(cf.id)}
                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateCustomField} className="space-y-2.5 border-t border-slate-100 pt-3">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newFieldName}
                onChange={(e) => setNewFieldName(e.target.value)}
                placeholder="Field name (e.g., Campus)"
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <select
                value={newFieldType}
                onChange={(e) => setNewFieldType(e.target.value)}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              >
                <option value="text">Text</option>
                <option value="number">Number</option>
                <option value="select">Dropdown Select</option>
              </select>
            </div>
            {newFieldType === 'select' ? (
              <input
                type="text"
                value={newFieldOptions}
                onChange={(e) => setNewFieldOptions(e.target.value)}
                placeholder="Dropdown options (comma separated)"
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
            ) : null}
            <Button type="submit" variant="secondary" size="xs">
              <Plus className="h-3.5 w-3.5" /> Add Custom Field
            </Button>
          </form>
        </section>

        {/* Priorities & Tags */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <Tag className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">Configurable Priorities & Tags</h2>
            </div>

            <p className="text-xs font-medium text-slate-600 mb-1.5">Priority Levels</p>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {priorities.map((pr) => (
                <span
                  key={pr}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {pr}
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                placeholder="Custom priority label..."
                className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <Button
                variant="secondary"
                size="xs"
                onClick={() => {
                  addPriority(newPriority);
                  setNewPriority('');
                }}
              >
                Add Priority
              </Button>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <p className="text-xs font-medium text-slate-600 mb-1.5">Organization Tags</p>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {tags.map((tg) => (
                <span
                  key={tg}
                  className="rounded-md border border-indigo-100 bg-indigo-50/70 px-2 py-0.5 text-xs font-medium text-indigo-700"
                >
                  #{tg}
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="New tag..."
                className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              />
              <Button
                variant="secondary"
                size="xs"
                onClick={() => {
                  addTag(newTag);
                  setNewTag('');
                }}
              >
                Add Tag
              </Button>
            </div>
          </div>
        </section>
      </div>

      {/* n8n + MongoDB API Integration & Sandbox Reset */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Webhook className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              n8n Orchestration & MongoDB Integration Status
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Endpoint Base:{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px]">
              {import.meta.env.VITE_API_BASE_URL || 'Not set (Using isolated demo store)'}
            </code>{' '}
            · Mode: <strong>{IS_MOCK_MODE ? 'Frontend Demo Sandbox' : 'Live n8n Gateway'}</strong>
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={() => setConfirmReset(true)}>
          <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
        </Button>
      </section>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemoData}
        title="Reset workspace demo data?"
        description="This restores initial sample departments, projects, tasks, and custom workflows."
        confirmLabel="Reset Store"
      />
    </div>
  );
}
