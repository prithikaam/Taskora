import React from 'react';
import { Award, CheckCircle2, Clock, Mail, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { Avatar } from '../../components/common/Avatar';
import { DepartmentBadge, RoleBadge } from '../../components/common/Badge';
import { isTaskCompleted, isTaskOverdue } from '../../utils/dateUtils';

export function ProfilePage() {
  const { user } = useAuth();
  const { departments, teams, tasks, workflows } = useAppData();

  const dept = departments.find((d) => d.id === user?.departmentId);
  const myTeams = teams.filter((tm) => tm.memberIds.includes(user?.id));
  const myTasks = tasks.filter((t) => t.assigneeId === user?.id);
  const completed = myTasks.filter((t) => isTaskCompleted(t, workflows)).length;
  const overdue = myTasks.filter((t) => isTaskOverdue(t, workflows)).length;
  const rate = myTasks.length ? Math.round((completed / myTasks.length) * 100) : 0;

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        breadcrumbs={[{ label: 'My Workspace' }, { label: 'My Profile' }]}
        title="My Profile & Productivity Summary"
        description="Your organizational memberships, role details, and personal completion track record."
      />

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={user?.name} color={user?.avatarColor} size="xl" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">{user?.name}</h2>
                <RoleBadge role={user?.role} />
              </div>
              <p className="text-sm text-slate-600">{user?.title}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" /> {user?.email}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {user?.location || 'Remote'}
                </span>
                <DepartmentBadge department={dept} />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-xs text-slate-500">Completed Tasks</p>
              <p className="text-xl font-bold text-slate-900 tabular-nums">{completed}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
            <Clock className="h-5 w-5 text-amber-600" />
            <div>
              <p className="text-xs text-slate-500">Active / Overdue</p>
              <p className="text-xl font-bold text-slate-900 tabular-nums">
                {myTasks.length - completed} ({overdue} overdue)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
            <Award className="h-5 w-5 text-indigo-600" />
            <div>
              <p className="text-xs text-slate-500">Personal Completion</p>
              <p className="text-xl font-bold text-indigo-700 tabular-nums">{rate}%</p>
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Team Memberships
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {myTeams.length === 0 ? (
              <span className="text-xs text-slate-500">Individual contributor</span>
            ) : (
              myTeams.map((tm) => (
                <span
                  key={tm.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
                >
                  {tm.name}
                </span>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
