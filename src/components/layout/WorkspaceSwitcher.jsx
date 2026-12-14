import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronsUpDown, Plus, Building2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { cn } from '../../utils/cn';

export function WorkspaceSwitcher({ collapsed = false }) {
  const { workspaces, activeWorkspace, switchWorkspace, createWorkspace } = useAppData();
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [wsName, setWsName] = useState('');
  const [wsDesc, setWsDesc] = useState('');
  const [wsPlan, setWsPlan] = useState('Business');
  const containerRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!wsName.trim()) return;
    createWorkspace({ name: wsName.trim(), description: wsDesc.trim(), plan: wsPlan });
    setWsName('');
    setWsDesc('');
    setCreateOpen(false);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        title={collapsed ? activeWorkspace?.name : undefined}
        className={cn(
          'flex w-full items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 py-2 text-left transition-colors hover:border-slate-300 hover:bg-white cursor-pointer',
          collapsed && 'justify-center px-1.5'
        )}
      >
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[11px] font-bold text-white shadow-xs"
          style={{ backgroundColor: activeWorkspace?.color || '#4338ca' }}
        >
          {activeWorkspace?.code || 'WS'}
        </span>
        {!collapsed ? (
          <>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900">
                {activeWorkspace?.name}
              </p>
              <p className="truncate text-[11px] text-slate-500">{activeWorkspace?.plan} Plan</p>
            </div>
            <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          </>
        ) : null}
      </button>

      {open ? (
        <div
          className={cn(
            'absolute left-0 z-40 mt-1.5 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl',
            collapsed && 'left-14 top-0 mt-0'
          )}
        >
          <p className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Switch Workspace
          </p>
          <div className="space-y-0.5">
            {workspaces.map((ws) => {
              const selected = ws.id === activeWorkspace?.id;
              return (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => {
                    switchWorkspace(ws.id);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer',
                    selected ? 'bg-indigo-50/80 text-indigo-900' : 'hover:bg-slate-50 text-slate-700'
                  )}
                >
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white"
                    style={{ backgroundColor: ws.color }}
                  >
                    {ws.code}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold">{ws.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{ws.plan}</p>
                  </div>
                  {selected ? <Check className="h-3.5 w-3.5 text-indigo-600" /> : null}
                </button>
              );
            })}
          </div>
          <div className="my-1 border-t border-slate-100" />
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setCreateOpen(true);
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-indigo-700 hover:bg-indigo-50 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Create New Workspace
          </button>
        </div>
      ) : null}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Workspace"
        subtitle="Organize departments, teams, and projects inside an isolated workspace."
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleCreate}>
              Create Workspace
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700">Workspace Name</label>
            <div className="relative mt-1">
              <Building2 className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={wsName}
                onChange={(e) => setWsName(e.target.value)}
                placeholder="e.g., Pacific Academic Division"
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Plan / Scope</label>
            <select
              value={wsPlan}
              onChange={(e) => setWsPlan(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="Enterprise">Enterprise</option>
              <option value="Business">Business</option>
              <option value="Department">Department</option>
              <option value="Personal">Personal</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Description</label>
            <textarea
              rows={3}
              value={wsDesc}
              onChange={(e) => setWsDesc(e.target.value)}
              placeholder="Purpose and teams operating in this workspace..."
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
