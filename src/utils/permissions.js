export const ROLES = {
  ADMIN: 'admin',
  LEADER: 'leader',
  MEMBER: 'member',
};

export const ROLE_LABELS = {
  admin: 'Admin',
  leader: 'Team Leader',
  member: 'Team Member',
};

export const ROLE_HOME_PATHS = {
  admin: '/admin/overview',
  leader: '/leader/overview',
  member: '/member/overview',
};

export const PRIORITY_CONFIG = {
  Urgent: {
    label: 'Urgent',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-red-600',
    barClass: 'bg-red-500',
    rank: 4,
  },
  High: {
    label: 'High',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    barClass: 'bg-amber-500',
    rank: 3,
  },
  Medium: {
    label: 'Medium',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dotClass: 'bg-indigo-500',
    barClass: 'bg-indigo-500',
    rank: 2,
  },
  Low: {
    label: 'Low',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    dotClass: 'bg-slate-400',
    barClass: 'bg-slate-400',
    rank: 1,
  },
};

export function getStatusBadgeClass(category) {
  if (category === 'completed') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (category === 'in_progress') return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-slate-100 text-slate-700 border-slate-200';
}

export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function canCreateProjects(role) {
  return role === ROLES.ADMIN || role === ROLES.LEADER;
}

export function canManageUsers(role) {
  return role === ROLES.ADMIN;
}

export function canManageTeams(role) {
  return role === ROLES.ADMIN;
}

export function canAssignTasks(role) {
  return role === ROLES.ADMIN || role === ROLES.LEADER;
}

export function canDeleteTasks(role) {
  return role === ROLES.ADMIN || role === ROLES.LEADER;
}

export function canManageWorkflows(role) {
  return role === ROLES.ADMIN;
}
