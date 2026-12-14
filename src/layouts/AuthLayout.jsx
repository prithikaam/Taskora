import React from 'react';
import { Outlet } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { TaskoraLogo } from '../assets/TaskoraLogo';

function AuthShowcase() {
  return (
    <aside className="relative hidden min-h-screen overflow-hidden bg-slate-950 text-white lg:flex lg:w-[52%] lg:flex-col lg:justify-between lg:p-10 xl:w-[54%] xl:p-14">
      <div className="pointer-events-none absolute -right-36 -top-32 h-96 w-96 rounded-full bg-indigo-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />

      <div className="relative z-10">
        <TaskoraLogo light />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-xl py-12 lg:py-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-400/10 px-3 py-1.5 text-xs font-medium text-indigo-200">
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-300" />
          Work, made clearer
        </span>
        <h1 className="mt-5 max-w-lg text-4xl font-semibold leading-tight tracking-tight text-white xl:text-[2.75rem]">
          Give your team a better way to move work forward.
        </h1>
        <p className="mt-4 max-w-lg text-sm leading-6 text-slate-300 xl:text-base">
          Bring projects, people, and priorities together in one calm, organized workspace.
        </p>
      </div>

      <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
        <span>One workspace for your organization, teams, and work.</span>
      </div>
    </aside>
  );
}

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      <AuthShowcase />

      <div className="flex flex-1 flex-col items-center justify-center bg-[#f6f7fb] p-6 sm:p-10">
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
