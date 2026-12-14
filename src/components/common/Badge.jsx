import React from 'react';
import { PRIORITY_CONFIG, ROLE_LABELS, getStatusBadgeClass } from '../../utils/permissions';
import { getStatusCategory } from '../../utils/dateUtils';
import { cn } from '../../utils/cn';

export function PriorityBadge({ priority, className }) {
  const cfg = PRIORITY_CONFIG[priority] || {
    label: priority || 'Medium',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    dotClass: 'bg-violet-500',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        cfg.badgeClass,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', cfg.dotClass)} />
      {cfg.label}
    </span>
  );
}

export function StatusBadge({ status, workflows = [], className }) {
  const category = getStatusCategory(status, workflows);
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        getStatusBadgeClass(category),
        className
      )}
    >
      {status}
    </span>
  );
}

export function DepartmentBadge({ department, className }) {
  if (!department) return null;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 whitespace-nowrap',
        className
      )}
    >
      <span
        className="h-2 w-2 rounded-full shrink-0"
        style={{ backgroundColor: department.color || '#4f46e5' }}
      />
      {department.name}
    </span>
  );
}

export function RoleBadge({ role, className }) {
  const styles = {
    admin: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    leader: 'bg-violet-50 text-violet-700 border-violet-200',
    member: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap',
        styles[role] || styles.member,
        className
      )}
    >
      {ROLE_LABELS[role] || role}
    </span>
  );
}
