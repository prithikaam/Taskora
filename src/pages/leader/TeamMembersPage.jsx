import React, { useMemo } from 'react';
import { Plus, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { Avatar } from '../../components/common/Avatar';
import { DepartmentBadge, RoleBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { isTaskCompleted, isTaskOverdue } from '../../utils/dateUtils';

export function TeamMembersPage() {
  const { user } = useAuth();
  const { teams, users, tasks, departments, workflows, openCreateTaskModal } = useAppData();

  const myTeams = useMemo(
    () => teams.filter((tm) => tm.leaderId === user?.id || tm.memberIds.includes(user?.id)),
    [teams, user]
  );

  const memberIds = useMemo(() => {
    const set = new Set();
    myTeams.forEach((tm) => tm.memberIds.forEach((id) => set.add(id)));
    return set;
  }, [myTeams]);

  const teamMembers = useMemo(
    () => users.filter((u) => memberIds.has(u.id) || myTeams.length === 0),
    [users, memberIds, myTeams]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Team Leader' }, { label: 'Team Members & Workload' }]}
        title="Team Members & Workload"
        description="Balance task assignments across your team and assign new deliverables directly."
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {teamMembers.map((member) => {
          const dept = departments.find((d) => d.id === member.departmentId);
          const memberTasks = tasks.filter((t) => t.assigneeId === member.id);
          const completed = memberTasks.filter((t) => isTaskCompleted(t, workflows)).length;
          const overdue = memberTasks.filter((t) => isTaskOverdue(t, workflows)).length;
          const active = memberTasks.length - completed;
          const rate = memberTasks.length
            ? Math.round((completed / memberTasks.length) * 100)
            : 0;

          return (
            <div
              key={member.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={member.name} color={member.avatarColor} size="lg" />
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">{member.name}</h3>
                      <p className="text-xs text-slate-500">{member.title}</p>
                    </div>
                  </div>
                  <RoleBadge role={member.role} />
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <DepartmentBadge department={dept} />
                  <span className="text-[11px] text-slate-400">{member.location}</span>
                </div>
              </div>

              <div className="mt-4 space-y-3 border-t border-slate-100 pt-3.5">
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-slate-50 py-1.5">
                    <p className="text-slate-400">Active</p>
                    <p className="font-bold text-slate-900 tabular-nums">{active}</p>
                  </div>
                  <div className="rounded-lg bg-emerald-50/70 py-1.5">
                    <p className="text-emerald-700">Done</p>
                    <p className="font-bold text-emerald-700 tabular-nums">{completed}</p>
                  </div>
                  <div className="rounded-lg bg-red-50/70 py-1.5">
                    <p className="text-red-700">Overdue</p>
                    <p className="font-bold text-red-700 tabular-nums">{overdue}</p>
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      {overdue > 0 ? (
                        <AlertCircle className="h-3.5 w-3.5 text-red-500" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      )}
                      Completion Rate
                    </span>
                    <span className="font-semibold text-slate-800 tabular-nums">{rate}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="xs"
                  className="w-full"
                  onClick={() =>
                    openCreateTaskModal({
                      assigneeId: member.id,
                      departmentId: member.departmentId,
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Assign Task to {member.name.split(' ')[0]}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
