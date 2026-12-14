import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UsersRound,
  CheckSquare,
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Plus,
  Download,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { KpiCard } from '../../components/dashboard/KpiCard';
import {
  ChartCard,
  CompletionTrendChart,
  DepartmentWorkloadChart,
  StatusDonutChart,
} from '../../components/dashboard/AnalyticsCharts';
import { UpcomingDeadlinesWidget } from '../../components/dashboard/UpcomingDeadlinesWidget';
import { RecentActivityFeed } from '../../components/dashboard/RecentActivityFeed';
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

export function AdminOverview() {
  const {
    users,
    teams,
    tasks,
    departments,
    workflows,
    activeWorkspace,
    openCreateTaskModal,
    setActiveTaskId,
  } = useAppData();
  const navigate = useNavigate();

  const workspaceTasks = useMemo(
    () => tasks.filter((t) => t.workspaceId === activeWorkspace?.id),
    [tasks, activeWorkspace]
  );

  const metrics = useMemo(() => {
    const total = workspaceTasks.length;
    const completed = workspaceTasks.filter((t) => isTaskCompleted(t, workflows)).length;
    const overdue = workspaceTasks.filter((t) => isTaskOverdue(t, workflows)).length;
    const active = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      totalUsers: users.length,
      totalTeams: teams.filter((tm) => tm.workspaceId === activeWorkspace?.id).length,
      totalTasks: total,
      activeTasks: active,
      completedTasks: completed,
      overdueTasks: overdue,
      completionRate,
    };
  }, [workspaceTasks, users.length, teams, activeWorkspace, workflows]);

  const deptChartData = useMemo(() => {
    const wsDepts = departments.filter((d) => d.workspaceId === activeWorkspace?.id);
    return wsDepts.map((dept) => {
      const deptTasks = workspaceTasks.filter((t) => t.departmentId === dept.id);
      const completed = deptTasks.filter((t) => isTaskCompleted(t, workflows)).length;
      const overdue = deptTasks.filter((t) => isTaskOverdue(t, workflows)).length;
      const active = deptTasks.length - completed;
      return {
        name: dept.name.split(' ')[0],
        fullName: dept.name,
        active,
        completed,
        overdue,
        total: deptTasks.length,
      };
    });
  }, [departments, activeWorkspace, workspaceTasks, workflows]);

  const statusDonutData = useMemo(() => {
    const pending = workspaceTasks.filter(
      (t) => getStatusCategory(t.status, workflows) === 'pending'
    ).length;
    const inProgress = workspaceTasks.filter(
      (t) => getStatusCategory(t.status, workflows) === 'in_progress'
    ).length;
    const completed = workspaceTasks.filter((t) => isTaskCompleted(t, workflows)).length;
    const overdue = workspaceTasks.filter((t) => isTaskOverdue(t, workflows)).length;

    return [
      { name: 'Pending', value: pending, color: '#64748b' },
      { name: 'In Progress', value: inProgress, color: '#d97706' },
      { name: 'Completed', value: completed, color: '#059669' },
      { name: 'Overdue', value: overdue, color: '#dc2626' },
    ];
  }, [workspaceTasks, workflows]);

  const handleExportSummary = () => {
    const header = 'ID,Title,Status,Priority,Due Date\n';
    const rows = workspaceTasks
      .map((t) => `"${t.id}","${t.title.replace(/"/g, '""')}","${t.status}","${t.priority}","${t.dueDate}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskora-org-summary-${activeWorkspace?.code || 'org'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Admin' }, { label: 'Organization Overview' }]}
        title="Organization Overview"
        description={`Executive governance and cross-department performance in ${activeWorkspace?.name}.`}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleExportSummary}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
            <Button size="sm" onClick={() => openCreateTaskModal()}>
              <Plus className="h-3.5 w-3.5" />
              New Task
            </Button>
          </>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <KpiCard
          title="Total Users"
          value={metrics.totalUsers}
          subtitle="Active organization seats"
          icon={Users}
          tone="indigo"
          onClick={() => navigate('/admin/users')}
        />
        <KpiCard
          title="Total Teams"
          value={metrics.totalTeams}
          subtitle="Cross-functional units"
          icon={UsersRound}
          tone="violet"
          onClick={() => navigate('/admin/teams')}
        />
        <KpiCard
          title="Total Tasks"
          value={metrics.totalTasks}
          subtitle="In active workspace"
          icon={CheckSquare}
          tone="slate"
          onClick={() => navigate('/admin/tasks')}
        />
        <KpiCard
          title="Active Tasks"
          value={metrics.activeTasks}
          subtitle="Pending & in progress"
          icon={Clock}
          tone="amber"
          onClick={() => navigate('/admin/tasks')}
        />
        <KpiCard
          title="Completed"
          value={metrics.completedTasks}
          subtitle="Verified deliverables"
          icon={CheckCircle2}
          tone="emerald"
        />
        <KpiCard
          title="Overdue"
          value={metrics.overdueTasks}
          subtitle="Requires escalation"
          icon={AlertTriangle}
          tone="red"
        />
        <KpiCard
          title="Org Completion"
          value={`${metrics.completionRate}%`}
          subtitle="Workspace completion rate"
          icon={TrendingUp}
          tone="indigo"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ChartCard
            title="Department-wise Workload & Completion"
            subtitle="Active, completed, and overdue deliverables across departments"
            rightAction={
              <Button variant="ghost" size="xs" onClick={() => navigate('/admin/reports')}>
                Full Analytics
              </Button>
            }
          >
            <DepartmentWorkloadChart data={deptChartData} />
          </ChartCard>
        </div>
        <ChartCard
          title="Task Status & Overdue Split"
          subtitle="Real-time status breakdown across workspace"
        >
          <StatusDonutChart data={statusDonutData} />
        </ChartCard>
      </div>

      {/* Second Analytics Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard
          title="Organization Completion Velocity"
          subtitle="Weekly created vs. completed deliverables trend"
        >
          <CompletionTrendChart data={WEEKLY_COMPLETION_TREND} />
        </ChartCard>

        <RecentActivityFeed tasks={workspaceTasks} title="Organization-Wide Activity" />
      </div>

      {/* Deadlines & Task Summary Table */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <div className="xl:col-span-2">
          <UpcomingDeadlinesWidget tasks={workspaceTasks} title="Critical Upcoming Deadlines" />
        </div>

        <div className="xl:col-span-3 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Department Task Summary</h3>
              <p className="text-xs text-slate-500">High-priority and recently updated items</p>
            </div>
            <Button variant="secondary" size="xs" onClick={() => navigate('/admin/tasks')}>
              View All Tasks
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2 font-medium">Task</th>
                  <th className="pb-2 font-medium">Department</th>
                  <th className="pb-2 font-medium">Assignee</th>
                  <th className="pb-2 font-medium">Priority</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium text-right">Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {workspaceTasks.slice(0, 6).map((task) => {
                  const dept = departments.find((d) => d.id === task.departmentId);
                  const assignee = users.find((u) => u.id === task.assigneeId);
                  return (
                    <tr
                      key={task.id}
                      onClick={() => setActiveTaskId(task.id)}
                      className="hover:bg-slate-50 cursor-pointer"
                    >
                      <td className="py-2.5 pr-3 font-medium text-slate-900 max-w-[200px] truncate">
                        {task.title}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-600 whitespace-nowrap">
                        {dept?.name || 'General'}
                      </td>
                      <td className="py-2.5 pr-3">
                        {assignee ? (
                          <div className="flex items-center gap-1.5">
                            <Avatar name={assignee.name} color={assignee.avatarColor} size="xs" />
                            <span className="truncate max-w-[90px] text-slate-700">{assignee.name}</span>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-2.5 pr-3">
                        <PriorityBadge priority={task.priority} />
                      </td>
                      <td className="py-2.5 pr-3">
                        <StatusBadge status={task.status} workflows={workflows} />
                      </td>
                      <td className="py-2.5 text-right tabular-nums text-slate-500 whitespace-nowrap">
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
    </div>
  );
}
