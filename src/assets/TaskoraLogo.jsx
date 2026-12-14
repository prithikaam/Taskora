import React from 'react';

export function TaskoraLogo({ collapsed = false, light = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-700 text-white shadow-sm ring-1 ring-indigo-800/20">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect x="3" y="4" width="8" height="7" rx="2" fill="currentColor" fillOpacity="0.95" />
          <rect x="13" y="4" width="8" height="4" rx="1.5" fill="#A5B4FC" />
          <rect x="13" y="10" width="8" height="10" rx="2" fill="currentColor" fillOpacity="0.95" />
          <rect x="3" y="13" width="8" height="7" rx="2" fill="#C4B5FD" />
        </svg>
      </div>
      {!collapsed ? (
        <div className="flex flex-col leading-none">
          <span
            className={`text-[15px] font-bold tracking-tight ${
              light ? 'text-white' : 'text-slate-900'
            }`}
          >
            TASKORA
          </span>
          <span
            className={`text-[10px] font-medium tracking-wider uppercase ${
              light ? 'text-indigo-200' : 'text-slate-400'
            }`}
          >
            Enterprise Work OS
          </span>
        </div>
      ) : null}
    </div>
  );
}
