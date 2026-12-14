import React, { useMemo } from 'react';
import { Plus } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { CalendarView } from '../../components/tasks/CalendarView';

export function CalendarPage({ scope = 'workspace', title = 'Schedule Calendar' }) {
  const { user } = useAuth();
  const { tasks, activeWorkspace, openCreateTaskModal } = useAppData();

  const scopedTasks = useMemo(() => {
    if (scope === 'my') {
      return tasks.filter((t) => t.assigneeId === user?.id);
    }
    return tasks.filter((t) => t.workspaceId === activeWorkspace?.id);
  }, [tasks, scope, user, activeWorkspace]);

  return (
    <div className="space-y-5">
      <PageHeader
        breadcrumbs={[{ label: activeWorkspace?.name || 'Workspace' }, { label: title }]}
        title={title}
        description="Review upcoming milestones, daily deadlines, and overdue deliverables across Month, Week, and Day views."
        actions={
          <Button
            size="sm"
            onClick={() =>
              openCreateTaskModal({
                assigneeId: scope === 'my' ? user?.id : undefined,
              })
            }
          >
            <Plus className="h-3.5 w-3.5" /> Schedule Task
          </Button>
        }
      />

      <CalendarView tasks={scopedTasks} />
    </div>
  );
}
