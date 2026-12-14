import React, { useMemo, useState } from 'react';
import { Plus, UsersRound, CheckCircle2, Trash2 } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Avatar } from '../../components/common/Avatar';
import { DepartmentBadge } from '../../components/common/Badge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { TeamModal } from '../../components/teams/TeamModal';
import { TeamDetailDrawer } from '../../components/teams/TeamDetailDrawer';
import { isTaskCompleted } from '../../utils/dateUtils';
import { canManageTeams } from '../../utils/permissions';

export function TeamsPage({ title = 'Team Management', description = 'Manage cross-functional teams, leaders, and workload completion.' }) {
  const { user } = useAuth();
  const {
    activeWorkspace,
    teams,
    users,
    departments,
    tasks,
    workflows,
    deleteTeam,
  } = useAppData();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [detailTeamId, setDetailTeamId] = useState(null);
  const [confirmDeleteTeam, setConfirmDeleteTeam] = useState(null);

  const visibleTeams = useMemo(
    () => teams.filter((tm) => tm.workspaceId === activeWorkspace?.id),
    [teams, activeWorkspace]
  );

  const detailTeam = teams.find((t) => t.id === detailTeamId) || null;
  const allowManage = canManageTeams(user?.role);

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: activeWorkspace?.name || 'Workspace' }, { label: title }]}
        title={title}
        description={description}
        actions={
          allowManage ? (
            <Button
              size="sm"
              onClick={() => {
                setEditingTeam(null);
                setModalOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Create Team
            </Button>
          ) : null
        }
      />

      {visibleTeams.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <UsersRound className="mx-auto h-8 w-8 text-slate-400" />
          <h3 className="mt-2 text-sm font-semibold text-slate-900">No teams in this workspace</h3>
          <p className="mt-1 text-xs text-slate-500">
            Create a team and assign a leader to coordinate departmental tasks.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleTeams.map((team) => {
            const dept = departments.find((d) => d.id === team.departmentId);
            const leader = users.find((u) => u.id === team.leaderId);
            const members = users.filter((u) => team.memberIds.includes(u.id));
            const teamTasks = tasks.filter((t) => t.teamId === team.id);
            const completed = teamTasks.filter((t) => isTaskCompleted(t, workflows)).length;
            const rate = teamTasks.length ? Math.round((completed / teamTasks.length) * 100) : 0;

            return (
              <div
                key={team.id}
                onClick={() => setDetailTeamId(team.id)}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition-all hover:border-indigo-300 hover:shadow-sm cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <DepartmentBadge department={dept} />
                    {allowManage ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmDeleteTeam(team);
                        }}
                        className="opacity-0 group-hover:opacity-100 rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        aria-label={`Delete ${team.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-indigo-700">
                    {team.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">{team.description}</p>
                </div>

                <div className="mt-4 space-y-3 border-t border-slate-100 pt-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Team Leader</span>
                    {leader ? (
                      <div className="flex items-center gap-1.5 font-medium text-slate-800">
                        <Avatar name={leader.name} color={leader.avatarColor} size="xs" />
                        <span>{leader.name}</span>
                      </div>
                    ) : (
                      <span className="text-slate-400">Unassigned</span>
                    )}
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        Completion Rate ({completed}/{teamTasks.length})
                      </span>
                      <span className="font-semibold text-slate-900 tabular-nums">{rate}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${rate}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center -space-x-1.5">
                      {members.slice(0, 5).map((m) => (
                        <Avatar key={m.id} name={m.name} color={m.avatarColor} size="xs" />
                      ))}
                    </div>
                    <span className="text-xs font-medium text-indigo-700">
                      {members.length} members · View activity
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TeamModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        editingTeam={editingTeam}
      />

      <TeamDetailDrawer
        team={detailTeam}
        onClose={() => setDetailTeamId(null)}
        onEdit={(tm) => {
          setDetailTeamId(null);
          setEditingTeam(tm);
          setModalOpen(true);
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteTeam)}
        onClose={() => setConfirmDeleteTeam(null)}
        onConfirm={() => confirmDeleteTeam && deleteTeam(confirmDeleteTeam.id)}
        title={`Remove team "${confirmDeleteTeam?.name}"?`}
        description="Existing tasks will remain in their projects, but team associations will be cleared."
        confirmLabel="Remove Team"
      />
    </div>
  );
}
