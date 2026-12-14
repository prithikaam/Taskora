import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  Sun,
  CalendarClock,
  Clock,
  Loader,
  CheckCircle2,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { KpiCard } from '../../components/dashboard/KpiCard';
import {
  ChartCard,
  CompletionTrendChart,
  StatusDonutChart,
} from '../../components/dashboard/AnalyticsCharts';
import { UpcomingDeadlinesWidget } from '../../components/dashboard/UpcomingDeadlinesWidget';
import { Button } from '../../components/common/Button';
import { PriorityBadge, StatusBadge } from '../../components/common/Badge';
import {
  formatShortDate,
  getStatusCategory,
  isTaskCompleted,
  isTaskDueToday,
  isTaskOverdue,
  isTaskUpcoming,
} from '../../utils/dateUtils';

const PERSONAL_WEEKLY_DATA = [
  { week: 'Mon', completed: 3, created: 2 },
  { week: 'Tue', completed: 4, created: 3 },
  { week: 'Wed', completed: 2, created: 4 },
  { week: 'Thu', completed: 5, created: 3 },
  { week: 'Fri', completed: 4, created: 2 },
];

export function MemberOverview() {
  const { user } = useAuth();
  const { tasks, departments, workflows, openCreateTaskModal, setActiveTaskId, updateTask, getWorkflowForDepartment } =
    useAppData();
  const navigate = useNavigate();

  const myTasks = useMemo(
    () => tasks.filter((t) => t.assigneeId === user?.id),
    [tasks, user]
  );

  const metrics = useMemo(() => {
    const today = myTasks.filter((t) => isTaskDueToday(t) && !isTaskCompleted(t, workflows)).length;
    const upcoming = myTasks.filter((t) => isTaskUpcoming(t, 7, workflows)).length;
    const pending = myTasks.filter((t) => getStatusCategory(t.status, workflows) === 'pending').length;
    const inProgress = myTasks.filter(
      (t) => getStatusCategory(t.status, workflows) === 'in_progress'
    ).length;
    const completed = myTasks.filter((t) => isTaskCompleted(t, workflows)).length;
    const overdue = myTasks.filter((t) => isTaskOverdue(t, workflows)).length;

    return {
      total: myTasks.length,
      today,
      upcoming,
      pending,
      inProgress,
      completed,
      overdue,
      completionRate: myTasks.length > 0 ? Math.round((completed / myTasks.length) * 100) : 0,
    };
  }, [myTasks, workflows]);

  const statusData = useMemo(
    () => [
      { name: 'Pending', value: metrics.pending, color: '#64748b' },
      { name: 'In Progress', value: metrics.inProgress, color: '#d97706' },
      { name: 'Completed', value: metrics.completed, color: '#059669' },
      { name: 'Overdue', value: metrics.overdue, color: '#dc2626' },
    ],
    [metrics]
  );

  const focusQueue = useMemo(() => {
    return [...myTasks]
      .filter((t) => !isTaskCompleted(t, workflows))
      .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'))
      .slice(0, 6);
  }, [myTasks, workflows]);

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'My Workspace' }, { label: 'My Overview' }]}
        title={`Good day, ${user?.name?.split(' ')[0] || 'Member'}`}
        description="Your personal work queue, today's priorities, and upcoming deadlines."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => navigate('/member/tasks')}>
              Open My Tasks
            </Button>
            <Button
              size="sm"
              onClick={() =>
                openCreateTaskModal({
                  assigneeId: user?.id,
                  departmentId: user?.departmentId,
                })
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Add Personal Task
            </Button>
          </>
        }
      />

      {/* Focused Member KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="My Tasks"
          value={metrics.total}
          subtitle={`${metrics.completionRate}% overall completion`}
          icon={CheckSquare}
          tone="indigo"
          onClick={() => navigate('/member/tasks')}
        />
        <KpiCard
          title="Today's Tasks"
          value={metrics.today}
          subtitle="Due before end of day"
          icon={Sun}
          tone="amber"
        />
        <KpiCard
          title="Upcoming (7 Days)"
          value={metrics.upcoming}
          subtitle="Scheduled deliverables"
          icon={CalendarClock}
          tone="violet"
          onClick={() => navigate('/member/calendar')}
        />
        <KpiCard
          title="Overdue"
          value={metrics.overdue}
          subtitle={metrics.overdue > 0 ? 'Needs immediate focus' : 'All caught up'}
          icon={AlertTriangle}
          tone={metrics.overdue > 0 ? 'red' : 'emerald'}
        />
      </div>

      {/* Status Breakdown */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Clock className="h-4 w-4 text-slate-500" />
            <span className="text-xs font-medium text-slate-600">Pending</span>
          </div>
          <span className="text-base font-bold text-slate-900 tabular-nums">{metrics.pending}</span>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Loader className="h-4 w-4 text-amber-600" />
            <span className="text-xs font-medium text-slate-600">In Progress</span>
          </div>
          <span className="text-base font-bold text-slate-900 tabular-nums">{metrics.inProgress}</span>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span className="text-xs font-medium text-slate-600">Completed</span>
          </div>
          <span className="text-base font-bold text-slate-900 tabular-nums">{metrics.completed}</span>
        </div>
      </div>

      {/* Today's Focus List + Personal Progress Chart */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Action Queue</h3>
              <p className="text-xs text-slate-500">Update task status directly or open full details</p>
            </div>
            <span className="text-xs font-medium text-indigo-700">{focusQueue.length} open</span>
          </div>

          {focusQueue.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-500">
              All your assigned tasks are completed.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {focusQueue.map((task) => {
                const dept = departments.find((d) => d.id === task.departmentId);
                const wf = getWorkflowForDepartment(task.departmentId);
                const completedStatus =
                  wf?.statuses?.find((s) => s.category === 'completed')?.label || 'Completed';

                return (
                  <div
                    key={task.id}
                    className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveTaskId(task.id)}
                      className="min-w-0 flex-1 text-left cursor-pointer group"
                    >
                      <p className="truncate text-sm font-medium text-slate-900 group-hover:text-indigo-700">
                        {task.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {dept?.name || 'General'} · Due{' '}
                        <span className={isTaskOverdue(task, workflows) ? 'font-semibold text-red-600' : ''}>
                          {formatShortDate(task.dueDate)}
                        </span>
                      </p>
                    </button>

                    <div className="flex shrink-0 items-center gap-2">
                      <PriorityBadge priority={task.priority} />
                      <StatusBadge status={task.status} workflows={workflows} />
                      <Button
                        variant="secondary"
                        size="xs"
                        onClick={() => updateTask(task.id, { status: completedStatus })}
                      >
                        Mark Done
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-5">
          <ChartCard title="Personal Progress Split" subtitle="Status of all work assigned to you">
            <StatusDonutChart data={statusData} />
          </ChartCard>
        </div>
      </div>

      {/* Weekly Productivity & Upcoming Deadlines */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Weekly Productivity" subtitle="Tasks completed vs. assigned this week">
          <CompletionTrendChart data={PERSONAL_WEEKLY_DATA} />
        </ChartCard>
        <UpcomingDeadlinesWidget tasks={myTasks} title="My Upcoming Deadlines" />
      </div>
    </div>
  );
}
