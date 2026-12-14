import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  FolderKanban,
  Building2,
  Archive,
  Calendar,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Avatar } from '../../components/common/Avatar';
import { DepartmentBadge, PriorityBadge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ProjectModal } from '../../components/projects/ProjectModal';
import { ProjectDetailDrawer } from '../../components/projects/ProjectDetailDrawer';
import { formatShortDate, isTaskCompleted } from '../../utils/dateUtils';
import { canCreateProjects } from '../../utils/permissions';

export function WorkspacesPage() {
  const { user } = useAuth();
  const {
    activeWorkspace,
    departments,
    projects,
    tasks,
    users,
    workflows,
    createDepartment,
  } = useAppData();
  const navigate = useNavigate();

  const [selectedDeptId, setSelectedDeptId] = useState('all');
  const [showArchived, setShowArchived] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [detailProjectId, setDetailProjectId] = useState(null);

  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [deptName, setDeptName] = useState('');
  const [deptColor, setDeptColor] = useState('#4f46e5');
  const [deptWorkflowId, setDeptWorkflowId] = useState('wf-default');

  const wsDepartments = useMemo(
    () => departments.filter((d) => d.workspaceId === activeWorkspace?.id),
    [departments, activeWorkspace]
  );

  const wsProjects = useMemo(
    () =>
      projects.filter((p) => {
        if (p.workspaceId !== activeWorkspace?.id) return false;
        if (Boolean(p.archived) !== showArchived) return false;
        if (selectedDeptId !== 'all' && p.departmentId !== selectedDeptId) return false;
        return true;
      }),
    [projects, activeWorkspace, showArchived, selectedDeptId]
  );

  const detailProject = projects.find((p) => p.id === detailProjectId) || null;
  const tasksPath =
    user?.role === 'admin'
      ? '/admin/tasks'
      : user?.role === 'leader'
      ? '/leader/team-tasks'
      : '/member/tasks';
  const canManage = canCreateProjects(user?.role);

  const handleCreateDept = (e) => {
    e.preventDefault();
    if (!deptName.trim()) return;
    createDepartment({
      workspaceId: activeWorkspace?.id,
      name: deptName.trim(),
      color: deptColor,
      workflowId: deptWorkflowId,
    });
    setDeptName('');
    setDeptModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: activeWorkspace?.name || 'Workspace' }, { label: 'Workspaces & Projects' }]}
        title="Universal Workspaces & Projects"
        description={`Organize departments, workflows, and cross-functional projects inside ${activeWorkspace?.name}.`}
        actions={
          canManage ? (
            <>
              <Button variant="secondary" size="sm" onClick={() => setDeptModalOpen(true)}>
                <Building2 className="h-3.5 w-3.5" /> Add Department
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setEditingProject(null);
                  setProjectModalOpen(true);
                }}
              >
                <Plus className="h-3.5 w-3.5" /> New Project
              </Button>
            </>
          ) : null
        }
      />

      {/* Department Hierarchy Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedDeptId('all')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
              selectedDeptId === 'all'
                ? 'bg-indigo-700 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Layers className="h-3.5 w-3.5" /> All Departments
          </button>
          {wsDepartments.map((dept) => {
            const active = selectedDeptId === dept.id;
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => setSelectedDeptId(dept.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  active
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-800 font-semibold'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: dept.color }} />
                {dept.name}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowArchived((p) => !p)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
            showArchived
              ? 'border-amber-300 bg-amber-50 text-amber-800'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Archive className="h-3.5 w-3.5" />
          {showArchived ? 'Viewing Archived' : 'Show Archived'}
        </button>
      </div>

      {/* Project Cards Grid */}
      {wsProjects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <FolderKanban className="mx-auto h-8 w-8 text-slate-400" />
          <h3 className="mt-2 text-sm font-semibold text-slate-900">
            No {showArchived ? 'archived ' : ''}projects found
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Create a project for any department—HR, Marketing, Finance, Operations, Education, or IT.
          </p>
          {canManage && !showArchived ? (
            <Button
              size="sm"
              className="mt-4"
              onClick={() => {
                setEditingProject(null);
                setProjectModalOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Create First Project
            </Button>
          ) : null}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {wsProjects.map((proj) => {
            const dept = departments.find((d) => d.id === proj.departmentId);
            const owner = users.find((u) => u.id === proj.ownerId);
            const members = users.filter((u) => (proj.memberIds || []).includes(u.id));
            const pTasks = tasks.filter((t) => t.projectId === proj.id);
            const completed = pTasks.filter((t) => isTaskCompleted(t, workflows)).length;
            const pct = pTasks.length > 0 ? Math.round((completed / pTasks.length) * 100) : 0;

            return (
              <div
                key={proj.id}
                onClick={() => setDetailProjectId(proj.id)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-all hover:border-indigo-300 hover:shadow-sm cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <DepartmentBadge department={dept} />
                    <PriorityBadge priority={proj.priority} />
                  </div>

                  <h3 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-indigo-700">
                    {proj.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {proj.description}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t border-slate-100 pt-3.5">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        Progress ({completed}/{pTasks.length} tasks)
                      </span>
                      <span className="font-semibold text-slate-800 tabular-nums">{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center -space-x-1.5">
                      {members.slice(0, 4).map((m) => (
                        <Avatar key={m.id} name={m.name} color={m.avatarColor} size="xs" />
                      ))}
                      {members.length > 4 ? (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600 ring-2 ring-white">
                          +{members.length - 4}
                        </span>
                      ) : null}
                    </div>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {formatShortDate(proj.targetDate)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[11px]">
                    <span className="text-slate-400">Owner: {owner?.name || '—'}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`${tasksPath}?project=${proj.id}`);
                      }}
                      className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:underline cursor-pointer"
                    >
                      Open Tasks <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals & Drawers */}
      <ProjectModal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        editingProject={editingProject}
      />

      <ProjectDetailDrawer
        project={detailProject}
        onClose={() => setDetailProjectId(null)}
        onEdit={(proj) => {
          setDetailProjectId(null);
          setEditingProject(proj);
          setProjectModalOpen(true);
        }}
      />

      <Modal
        open={deptModalOpen}
        onClose={() => setDeptModalOpen(false)}
        title="Add Department / Category"
        subtitle="Create a custom department or functional group with its own workflow."
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setDeptModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleCreateDept}>
              Create Department
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreateDept} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700">Department Name *</label>
            <input
              type="text"
              required
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              placeholder="e.g., Legal & Compliance, Customer Success"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Workflow Pipeline</label>
            <select
              value={deptWorkflowId}
              onChange={(e) => setDeptWorkflowId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              {workflows.map((wf) => (
                <option key={wf.id} value={wf.id}>
                  {wf.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Accent Color</label>
            <input
              type="color"
              value={deptColor}
              onChange={(e) => setDeptColor(e.target.value)}
              className="mt-1 h-9 w-20 rounded border border-slate-200 p-1 cursor-pointer"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
