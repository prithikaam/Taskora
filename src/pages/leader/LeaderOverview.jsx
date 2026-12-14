import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  Send,
  UsersRound,
  Clock,
  Loader,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { KpiCard } from '../../components/dashboard/KpiCard';
import {
  ChartCard,
  CompletionTrendChart,
  MemberWorkloadChart,
  StatusDonutChart,
} from '../../components/dashboard/AnalyticsCharts';
import { UpcomingDeadlinesWidget } from '../../components/dashboard/UpcomingDeadlinesWidget';
import { Button } from '../../components/common/Button';
import { PriorityBadge, StatusBadge } from '../../components/common/Badge';
import { Avatar } from '../../components/common/Avatar';
import { WEEKLY_COMPLETION_TREND } from '../../data/mockData';
import {
  formatShortDate,
  getStatusCategory,
  isTaskCompleted,
  isTaskOverdue,
} from '../../utils/dateUtils';

export function LeaderOverview() {
  const { user } = useAuth();
  const { tasks, teams, users, workflows, activeWorkspace, openCreateTaskModal, setActiveTaskId } =
    useAppData();
  const navigate = useNavigate();

  const leaderTeams = useMemo(
    () =>
      teams.filter(
        (tm) =>
          tm.workspaceId === activeWorkspace?.id &&
          (tm.leaderId === user?.id || tm.memberIds.includes(user?.id))
      ),
    [teams, activeWorkspace, user]
  );

  const teamMemberIds = useMemo(() => {
    const ids = new Set();
    leaderTeams.forEach((tm) => tm.memberIds.forEach((id) => ids.add(id)));
    return ids;
  }, [leaderTeams]);

  const teamTasks = useMemo(() => {
    const wsTasks = tasks.filter((t) => t.workspaceId === activeWorkspace?.id);
    if (leaderTeams.length === 0) return wsTasks;
    return wsTasks.filter(
      (t) =>
        leaderTeams.some((tm) => tm.id === t.teamId) ||
        t.creatorId === user?.id ||
        t.assigneeId === user?.id
    );
  }, [tasks, activeWorkspace, leaderTeams, user]);

  const metrics = useMemo(() => {
    const myTasks = teamTasks.filter((t) => t.assigneeId === user?.id).length;
    const assignedByMe = teamTasks.filter((t) => t.creatorId === user?.id).length;
    const totalTeam = teamTasks.length;
    const pending = teamTasks.filter((t) => getStatusCategory(t.status, workflows) === 'pending').length;
    const inProgress = teamTasks.filter(
      (t) => getStatusCategory(t.status, workflows) === 'in_progress'
    ).length;
    const completed = teamTasks.filter((t) => isTaskCompleted(t, workflows)).length;
    const overdue = teamTasks.filter((t) => isTaskOverdue(t, workflows)).length;
    const rate = totalTeam > 0 ? Math.round((completed / totalTeam) * 100) : 0;

    return { myTasks, assignedByMe, totalTeam, pending, inProgress, completed, overdue, rate };
  }, [teamTasks, user, workflows]);

  const memberWorkloadData = useMemo(() => {
    const members = users.filter((u) => teamMemberIds.has(u.id));
    return members.map((m) => {
      const mTasks = teamTasks.filter((t) => t.assigneeId === m.id);
      const completed = mTasks.filter((t) => isTaskCompleted(t, workflows)).length;
      const open = mTasks.length - completed;
      return { name: m.name.split(' ')[0], open, completed };
    });
  }, [users, teamMemberIds, teamTasks, workflows]);

  const statusData = useMemo(
    () => [
      { name: 'Pending', value: metrics.pending, color: '#64748b' },
      { name: 'In Progress', value: metrics.inProgress, color: '#d97706' },
      { name: 'Completed', value: metrics.completed, color: '#059669' },
      { name: 'Overdue', value: metrics.overdue, color: '#dc2626' },
    ],
    [metrics]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Team Leader' }, { label: 'Team Overview' }]}
        title={`Welcome, ${user?.name?.split(' ')[0] || 'Leader'}`}
        description={`Coordinating ${leaderTeams.length} team(s) across ${activeWorkspace?.name}.`}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => navigate('/leader/team-tasks')}>
              Open Task Board
            </Button>
            <Button size="sm" onClick={() => openCreateTaskModal()}>
              <Plus className="h-3.5 w-3.5" />
              Assign New Task
            </Button>
          </>
        }
      />

      {/* Team Leader KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="My Tasks"
          value={metrics.myTasks}
          subtitle="Directly assigned to you"
          icon={CheckSquare}
          tone="indigo"
          onClick={() => navigate('/leader/my-tasks')}
        />
        <KpiCard
          title="Tasks Assigned by Me"
          value={metrics.assignedByMe}
          subtitle="Delegated across team"
          icon={Send}
          tone="violet"
          onClick={() => navigate('/leader/team-tasks')}
        />
        <KpiCard
          title="Team Tasks"
          value={metrics.totalTeam}
          subtitle={`${metrics.pending} pending · ${metrics.inProgress} active`}
          icon={UsersRound}
          tone="slate"
        />
        <KpiCard
          title="Team Completion Rate"
          value={`${metrics.rate}%`}
          subtitle={`${metrics.completed} completed · ${metrics.overdue} overdue`}
          icon={TrendingUp}
          tone="emerald"
        />
      </div>

      {/* Status Mini Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <Clock className="h-4 w-4 text-slate-500" />
          <div>
            <p className="text-xs text-slate-500">Pending</p>
            <p className="text-base font-bold text-slate-900 tabular-nums">{metrics.pending}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <Loader className="h-4 w-4 text-amber-600" />
          <div>
            <p className="text-xs text-slate-500">In Progress</p>
            <p className="text-base font-bold text-slate-900 tabular-nums">{metrics.inProgress}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <div>
            <p className="text-xs text-slate-500">Completed</p>
            <p className="text-base font-bold text-slate-900 tabular-nums">{metrics.completed}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <div>
            <p className="text-xs text-slate-500">Overdue</p>
            <p className="text-base font-bold text-red-600 tabular-nums">{metrics.overdue}</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartCard
            title="Member-wise Task Distribution"
            subtitle="Balancing open workload and completed deliverables per team member"
          >
            <MemberWorkloadChart data={memberWorkloadData} />
          </ChartCard>
        </div>
        <ChartCard title="Team Status Split" subtitle="Current workflow distribution">
          <StatusDonutChart data={statusData} />
        </ChartCard>
      </div>

      {/* Weekly Progress + Deadlines */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Weekly Team Progress" subtitle="Completed vs. newly assigned tasks">
          <CompletionTrendChart data={WEEKLY_COMPLETION_TREND} />
        </ChartCard>
        <UpcomingDeadlinesWidget tasks={teamTasks} title="Team Upcoming Deadlines" />
      </div>

      {/* Review Completed & Active Team Queue */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Team Deliverables Queue</h3>
            <p className="text-xs text-slate-500">Click any task to inspect subtasks, comments, or reassign</p>
          </div>
          <Button variant="secondary" size="xs" onClick={() => navigate('/leader/members')}>
            Manage Team Members
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="pb-2 font-medium">Task</th>
                <th className="pb-2 font-medium">Assignee</th>
                <th className="pb-2 font-medium">Priority</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium text-right">Due Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {teamTasks.slice(0, 7).map((task) => {
                const assignee = users.find((u) => u.id === task.assigneeId);
                return (
                  <tr
                    key={task.id}
                    onClick={() => setActiveTaskId(task.id)}
                    className="hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="py-2.5 pr-3 font-medium text-slate-900 max-w-[260px] truncate">
                      {task.title}
                    </td>
                    <td className="py-2.5 pr-3">
                      {assignee ? (
                        <div className="flex items-center gap-2">
                          <Avatar name={assignee.name} color={assignee.avatarColor} size="xs" />
                          <span className="text-slate-700">{assignee.name}</span>
                        </div>
                      ) : (
                        'Unassigned'
                      )}
                    </td>
                    <td className="py-2.5 pr-3">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td className="py-2.5 pr-3">
                      <StatusBadge status={task.status} workflows={workflows} />
                    </td>
                    <td className="py-2.5 text-right tabular-nums text-slate-500">
                      {formatShortDate(task.dueDate)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
