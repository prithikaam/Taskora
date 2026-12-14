import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import {
  ChartCard,
  CompletionTrendChart,
  DepartmentWorkloadChart,
  MemberWorkloadChart,
  StatusDonutChart,
} from '../../components/dashboard/AnalyticsCharts';
import { WEEKLY_COMPLETION_TREND } from '../../data/mockData';
import { getStatusCategory, isTaskCompleted, isTaskOverdue } from '../../utils/dateUtils';

export function ReportsPage() {
  const { activeWorkspace, tasks, departments, users, workflows } = useAppData();

  const wsTasks = useMemo(
    () => tasks.filter((t) => t.workspaceId === activeWorkspace?.id),
    [tasks, activeWorkspace]
  );

  const deptData = useMemo(() => {
    return departments
      .filter((d) => d.workspaceId === activeWorkspace?.id)
      .map((d) => {
        const dTasks = wsTasks.filter((t) => t.departmentId === d.id);
        const completed = dTasks.filter((t) => isTaskCompleted(t, workflows)).length;
        const overdue = dTasks.filter((t) => isTaskOverdue(t, workflows)).length;
        return {
          name: d.name.split(' ')[0],
          active: dTasks.length - completed,
          completed,
          overdue,
        };
      });
  }, [departments, activeWorkspace, wsTasks, workflows]);

  const memberData = useMemo(() => {
    return users
      .map((u) => {
        const uTasks = wsTasks.filter((t) => t.assigneeId === u.id);
        const completed = uTasks.filter((t) => isTaskCompleted(t, workflows)).length;
        return { name: u.name.split(' ')[0], open: uTasks.length - completed, completed };
      })
      .filter((row) => row.open + row.completed > 0);
  }, [users, wsTasks, workflows]);

  const priorityData = useMemo(() => {
    const counts = { Urgent: 0, High: 0, Medium: 0, Low: 0 };
    wsTasks.forEach((t) => {
      counts[t.priority] = (counts[t.priority] || 0) + 1;
    });
    return [
      { name: 'Urgent', value: counts.Urgent, color: '#dc2626' },
      { name: 'High', value: counts.High, color: '#d97706' },
      { name: 'Medium', value: counts.Medium, color: '#4f46e5' },
      { name: 'Low', value: counts.Low, color: '#64748b' },
    ];
  }, [wsTasks]);

  const handleExport = () => {
    const csv = [
      'ID,Title,Department,Priority,Status,DueDate,StageCategory',
      ...wsTasks.map((t) => {
        const dept = departments.find((d) => d.id === t.departmentId)?.name || '';
        const cat = getStatusCategory(t.status, workflows);
        return `"${t.id}","${t.title.replace(/"/g, '""')}","${dept}","${t.priority}","${t.status}","${t.dueDate}","${cat}"`;
      }),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskora-analytics-${activeWorkspace?.code || 'report'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: activeWorkspace?.name || 'Workspace' }, { label: 'Reports & Analytics' }]}
        title="Reports & Operational Analytics"
        description="Department workload distribution, priority exposure, and team delivery trends."
        actions={
          <Button variant="secondary" size="sm" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" /> Export Report CSV
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCard title="Department Workload & Overdue" subtitle="Active vs. completed vs. overdue">
          <DepartmentWorkloadChart data={deptData} />
        </ChartCard>
        <ChartCard title="Priority Exposure Breakdown" subtitle="Distribution across Urgency levels">
          <StatusDonutChart data={priorityData} />
        </ChartCard>
        <ChartCard title="Member Assignment Balance" subtitle="Open vs. completed tasks per assignee">
          <MemberWorkloadChart data={memberData} />
        </ChartCard>
        <ChartCard title="Throughput Velocity" subtitle="Weekly tasks completed vs. created">
          <CompletionTrendChart data={WEEKLY_COMPLETION_TREND} />
        </ChartCard>
      </div>
    </div>
  );
}
