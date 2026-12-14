import React, { useEffect, useState } from 'react';
import { useAppData } from '../../context/AppDataContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

export function TeamModal({ open, onClose, editingTeam = null }) {
  const { activeWorkspaceId, departments, users, createTeam, updateTeam } = useAppData();

  const wsDepts = departments.filter((d) => d.workspaceId === activeWorkspaceId);
  const leaders = users.filter((u) => u.role === 'leader' || u.role === 'admin');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [leaderId, setLeaderId] = useState('');
  const [memberIds, setMemberIds] = useState([]);

  useEffect(() => {
    if (!open) return;
    if (editingTeam) {
      setName(editingTeam.name);
      setDescription(editingTeam.description || '');
      setDepartmentId(editingTeam.departmentId);
      setLeaderId(editingTeam.leaderId);
      setMemberIds(editingTeam.memberIds || []);
    } else {
      setName('');
      setDescription('');
      setDepartmentId(wsDepts[0]?.id || departments[0]?.id || '');
      setLeaderId(leaders[0]?.id || users[0]?.id || '');
      setMemberIds([leaders[0]?.id].filter(Boolean));
    }
  }, [open, editingTeam]);

  const toggleMember = (id) => {
    setMemberIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const ensuredMembers = memberIds.includes(leaderId) ? memberIds : [leaderId, ...memberIds];
    const payload = {
      name: name.trim(),
      description: description.trim(),
      departmentId,
      leaderId,
      memberIds: ensuredMembers,
    };
    if (editingTeam) {
      await updateTeam(editingTeam.id, payload);
    } else {
      await createTeam(payload);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingTeam ? 'Edit Team' : 'Create New Team'}
      subtitle="Assign a team leader, department scope, and team members."
      size="md"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleSubmit}>
            {editingTeam ? 'Save Team' : 'Create Team'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-700">Team Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Procurement & Vendor Compliance"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Department</label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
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
            <label className="block text-xs font-medium text-slate-700">Team Leader</label>
            <select
              value={leaderId}
              onChange={(e) => setLeaderId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Team responsibilities and operational focus..."
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Team Members</label>
          <div className="flex flex-wrap gap-1.5">
            {users.map((u) => {
              const selected = memberIds.includes(u.id);
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => toggleMember(u.id)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    selected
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
