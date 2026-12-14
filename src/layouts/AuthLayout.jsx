import React from 'react';
import { Outlet } from 'react-router-dom';
import { CheckCircle2, Layers, ShieldCheck, Workflow } from 'lucide-react';
import { TaskoraLogo } from '../assets/TaskoraLogo';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Enterprise Showcase Panel */}
      <div className="hidden lg:flex lg:w-[46%] flex-col justify-between bg-slate-900 p-10 text-white">
        <div>
          <TaskoraLogo light />
          <div className="mt-14 max-w-md space-y-4">
            <span className="inline-flex items-center rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-200">
              Universal Work Management OS
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-white leading-tight">
              One platform for every department, workflow, and team.
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Align Human Resources, Marketing, Finance, Operations, Education, and IT under structured workspaces with role-tailored dashboards and configurable task pipelines.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 max-w-md">
            {[
              {
                icon: Layers,
                title: 'Universal Workspace Hierarchy',
                desc: 'Organize Workspaces → Departments → Teams → Projects → Tasks → Subtasks.',
              },
              {
                icon: Workflow,
                title: 'Department-Specific Workflows',
                desc: 'Tailored status pipelines for HR, Marketing, Finance, Ops, and Education.',
              },
              {
                icon: ShieldCheck,
                title: 'Role-Based Governance',
                desc: 'Dedicated dashboards and workflows for Admins, Team Leaders, and Members.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-800/40 p-3.5"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600/20 text-indigo-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>Prepared for n8n orchestration & MongoDB enterprise storage</span>
        </div>
      </div>

      {/* Right Auth Form Container */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        <div className="mb-8 lg:hidden">
          <TaskoraLogo />
        </div>
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
