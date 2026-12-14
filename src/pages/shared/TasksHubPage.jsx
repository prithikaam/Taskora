import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { List, Kanban, Calendar, GanttChart, Table2, Plus } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { useTaskFilters } from '../../hooks/useTaskFilters';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { TaskFilterBar } from '../../components/tasks/TaskFilterBar';
import { ListView } from '../../components/tasks/ListView';
import { KanbanBoard } from '../../components/tasks/KanbanBoard';
import { CalendarView } from '../../components/tasks/CalendarView';
import { TimelineView } from '../../components/tasks/TimelineView';
import { TableView } from '../../components/tasks/TableView';

const VIEWS = [
  { id: 'list', label: 'List', icon: List },
  { id: 'kanban', label: 'Kanban', icon: Kanban },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'timeline', label: 'Timeline', icon: GanttChart },
  { id: 'table', label: 'Table', icon: Table2 },
];

export function TasksHubPage({
  scope = 'workspace', // workspace | my | assigned | personal
  title = 'Tasks Workspace',
  description = 'Organize, prioritize, and track deliverables across views.',
  defaultView = 'list',
}) {
  const { user } = useAuth();
  const { tasks, teams, workflows, activeWorkspace, openCreateTaskModal } = useAppData();
  const [searchParams] = useSearchParams();
  const [activeView, setActiveView] = useState(defaultView);

  const deptParam = searchParams.get('dept');
  const projectParam = searchParams.get('project');

  const scopedTasks = useMemo(() => {
    if (scope === 'personal') {
      return tasks.filter(
        (t) =>
          (t.workspaceId === 'ws-3' || t.departmentId === 'dept-per') &&
          (t.assigneeId === user?.id || t.creatorId === user?.id)
      );
    }

    const wsTasks = tasks.filter((t) => t.workspaceId === activeWorkspace?.id);
    if (scope === 'my') {
      return wsTasks.filter((t) => t.assigneeId === user?.id);
    }
    if (scope === 'assigned') {
      return wsTasks.filter(
        (t) => t.assigneeId === user?.id || t.creatorId === user?.id
      );
    }
    if (scope === 'team') {
      const myTeams = teams.filter(
        (tm) => tm.leaderId === user?.id || tm.memberIds.includes(user?.id)
      );
      if (myTeams.length === 0) return wsTasks;
      return wsTasks.filter(
        (t) =>
          myTeams.some((tm) => tm.id === t.teamId) ||
          t.creatorId === user?.id ||
          t.assigneeId === user?.id
      );
    }
    return wsTasks;
  }, [tasks, scope, activeWorkspace, user, teams]);

  const { filters, setFilters, updateFilter, resetFilters, filteredTasks } = useTaskFilters(
    scopedTasks,
    workflows
  );

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      departmentId: deptParam || 'all',
      projectId: projectParam || 'all',
    }));
  }, [deptParam, projectParam, setFilters]);

  const handleCreate = () => {
    openCreateTaskModal({
      workspaceId: scope === 'personal' ? 'ws-3' : activeWorkspace?.id,
      departmentId:
        scope === 'personal'
          ? 'dept-per'
          : filters.departmentId !== 'all'
          ? filters.departmentId
          : undefined,
      projectId: filters.projectId !== 'all' ? filters.projectId : '',
      assigneeId: scope === 'my' || scope === 'personal' ? user?.id : undefined,
    });
  };

  return (
    <div className="space-y-4">
      <PageHeader
        breadcrumbs={[
          { label: scope === 'personal' ? 'Personal' : activeWorkspace?.name || 'Workspace' },
          { label: title },
        ]}
        title={title}
        description={description}
        actions={
          <>
            {/* Segmented View Switcher */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
              {VIEWS.map((view) => {
                const Icon = view.icon;
                const active = activeView === view.id;
                return (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => setActiveView(view.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-indigo-50 text-indigo-700 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{view.label}</span>
                  </button>
                );
              })}
            </div>

            <Button size="sm" onClick={handleCreate}>
              <Plus className="h-3.5 w-3.5" />
              New Task
            </Button>
          </>
        }
      />

      <TaskFilterBar
        filters={filters}
        updateFilter={updateFilter}
        resetFilters={resetFilters}
        resultCount={filteredTasks.length}
      />

      {/* Dynamic View Renderer preserving current filter & task context */}
      {activeView === 'list' ? (
        <ListView tasks={filteredTasks} onCreateTask={handleCreate} />
      ) : null}
      {activeView === 'kanban' ? (
        <KanbanBoard tasks={filteredTasks} selectedDepartmentId={filters.departmentId} />
      ) : null}
      {activeView === 'calendar' ? <CalendarView tasks={filteredTasks} /> : null}
      {activeView === 'timeline' ? <TimelineView tasks={filteredTasks} /> : null}
      {activeView === 'table' ? <TableView tasks={filteredTasks} /> : null}
    </div>
  );
}
