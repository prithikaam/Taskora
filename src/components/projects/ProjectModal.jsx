import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { offsetDateISO, todayISO } from '../../utils/dateUtils';

const projectSchema = z.object({
  name: z.string().min(3, 'Project name must be at least 3 characters.'),
  description: z.string().optional(),
  departmentId: z.string().min(1, 'Department is required.'),
  teamId: z.string().optional(),
  ownerId: z.string().min(1, 'Project owner is required.'),
  startDate: z.string().min(1),
  targetDate: z.string().min(1),
  status: z.string().min(1),
  priority: z.string().min(1),
});

export function ProjectModal({ open, onClose, editingProject = null }) {
  const { user } = useAuth();
  const {
    activeWorkspaceId,
    departments,
    teams,
    users,
    priorities,
    createProject,
    updateProject,
  } = useAppData();

  const wsDepts = departments.filter((d) => d.workspaceId === activeWorkspaceId);
  const wsTeams = teams.filter((t) => t.workspaceId === activeWorkspaceId);

  const [selectedMembers, setSelectedMembers] = React.useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(projectSchema),
  });

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      reset({
        name: editingProject.name,
        description: editingProject.description || '',
        departmentId: editingProject.departmentId,
        teamId: editingProject.teamId || '',
        ownerId: editingProject.ownerId,
        startDate: editingProject.startDate,
        targetDate: editingProject.targetDate,
        status: editingProject.status,
        priority: editingProject.priority,
      });
      setSelectedMembers(editingProject.memberIds || []);
    } else {
      reset({
        name: '',
        description: '',
        departmentId: wsDepts[0]?.id || departments[0]?.id || '',
        teamId: wsTeams[0]?.id || '',
        ownerId: user?.id || users[0]?.id || '',
        startDate: todayISO(),
        targetDate: offsetDateISO(14),
        status: 'Active',
        priority: 'Medium',
      });
      setSelectedMembers([user?.id].filter(Boolean));
    }
  }, [open, editingProject, reset]);

  const toggleMember = (id) => {
    setSelectedMembers((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };

  const onSubmit = async (values) => {
    const payload = { ...values, memberIds: selectedMembers };
    if (editingProject) {
      await updateProject(editingProject.id, payload);
    } else {
      await createProject(payload);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingProject ? 'Edit Project' : 'Create New Project'}
      subtitle="Group department tasks, members, and target milestones."
      size="lg"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSubmit(onSubmit)}>
            {editingProject ? 'Save Project' : 'Create Project'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-700">Project Name *</label>
          <input
            type="text"
            {...register('name')}
            placeholder="e.g., Q1 Annual Recruitment Campaign"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          {errors.name ? <p className="mt-1 text-xs text-red-600">{errors.name.message}</p> : null}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">Description</label>
          <textarea
            rows={2}
            {...register('description')}
            placeholder="Objectives, deliverables, and departmental scope..."
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">Department *</label>
            <select
              {...register('departmentId')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
            >
              {(wsDepts.length ? wsDepts : departments).map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Assigned Team</label>
            <select
              {...register('teamId')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
            >
              <option value="">Cross-functional / None</option>
              {wsTeams.map((tm) => (
                <option key={tm.id} value={tm.id}>
                  {tm.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Project Owner *</label>
            <select
              {...register('ownerId')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-slate-700">Start Date</label>
            <input
              type="date"
              {...register('startDate')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Target Date</label>
            <input
              type="date"
              {...register('targetDate')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Status</label>
            <select
              {...register('status')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
            >
              <option value="Active">Active</option>
              <option value="On Track">On Track</option>
              <option value="At Risk">At Risk</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Priority</label>
            <select
              {...register('priority')}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
            >
              {priorities.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Project Members</label>
          <div className="flex flex-wrap gap-1.5">
            {users.map((u) => {
              const active = selectedMembers.includes(u.id);
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => toggleMember(u.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    active
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {u.name}
                </button>
              );
            })}
          </div>
        </div>
      </form>
    </Modal>
  );
}
