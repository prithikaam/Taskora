import React, { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, Calendar, CheckSquare, AlertCircle, GripVertical, Workflow } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { Avatar } from '../common/Avatar';
import { DepartmentBadge, PriorityBadge } from '../common/Badge';
import { formatShortDate, getStatusCategory, isTaskOverdue } from '../../utils/dateUtils';
import { PRIORITY_CONFIG } from '../../utils/permissions';

function KanbanTaskCard({ task, isDraggingOverlay = false }) {
  const { users, departments, workflows, setActiveTaskId } = useAppData();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { task } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const assignee = users.find((u) => u.id === task.assigneeId);
  const dept = departments.find((d) => d.id === task.departmentId);
  const overdue = isTaskOverdue(task, workflows);
  const doneSubs = (task.subtasks || []).filter((s) => s.completed).length;
  const totalSubs = (task.subtasks || []).length;
  const prioBar = PRIORITY_CONFIG[task.priority]?.barClass || 'bg-indigo-500';

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => {
        if (!isDragging) setActiveTaskId(task.id);
      }}
      className={`group relative rounded-xl border bg-white p-3.5 shadow-2xs transition-all cursor-pointer ${
        isDragging ? 'opacity-40 border-indigo-400' : 'border-slate-200 hover:border-indigo-300 hover:shadow-sm'
      } ${isDraggingOverlay ? 'shadow-xl ring-2 ring-indigo-500 rotate-[1deg]' : ''}`}
    >
      {/* Subtle Priority Indicator Bar */}
      <div className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${prioBar}`} />

      <div className="flex items-start justify-between gap-2 pl-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] font-semibold text-slate-400">{task.id}</span>
          <PriorityBadge priority={task.priority} />
        </div>
        <button
          type="button"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          aria-label="Drag task card"
          className="rounded p-1 text-slate-300 hover:bg-slate-100 hover:text-slate-600 cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
      </div>

      <h4 className="mt-2 pl-1.5 text-xs font-semibold leading-snug text-slate-900 group-hover:text-indigo-700">
        {task.title}
      </h4>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pl-1.5">
        <DepartmentBadge department={dept} className="text-[10px] px-1.5 py-0.5" />
        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
          {task.status}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 pl-1.5">
        <div className="flex items-center gap-2.5 text-[11px]">
          <span
            className={`inline-flex items-center gap-1 tabular-nums ${
              overdue ? 'font-semibold text-red-600' : 'text-slate-500'
            }`}
          >
            {overdue ? <AlertCircle className="h-3 w-3" /> : <Calendar className="h-3 w-3" />}
            {formatShortDate(task.dueDate)}
          </span>
          {totalSubs > 0 ? (
            <span className="inline-flex items-center gap-1 text-slate-500 tabular-nums">
              <CheckSquare className="h-3 w-3" />
              {doneSubs}/{totalSubs}
            </span>
          ) : null}
        </div>
        {assignee ? <Avatar name={assignee.name} color={assignee.avatarColor} size="xs" /> : null}
      </div>
    </div>
  );
}

function KanbanColumn({ column, tasks, onAddInColumn }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div
      ref={setNodeRef}
      className={`flex min-h-[420px] min-w-[295px] flex-1 flex-col rounded-xl border transition-colors ${
        isOver ? 'border-indigo-400 bg-indigo-50/40' : 'border-slate-200 bg-slate-100/60'
      }`}
    >
      <div className="flex items-center justify-between border-b border-slate-200/80 px-3.5 py-3">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: column.color }}
          />
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-800">
            {column.label}
          </h3>
          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 shadow-2xs tabular-nums">
            {tasks.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onAddInColumn(column)}
          title={`Add task in ${column.label}`}
          className="rounded-md p-1 text-slate-500 hover:bg-white hover:text-indigo-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex-1 space-y-2.5 p-2.5 overflow-y-auto max-h-[65vh]">
          {tasks.map((task) => (
            <KanbanTaskCard key={task.id} task={task} />
          ))}
          {tasks.length === 0 ? (
            <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs text-slate-400">
              Drop tasks here
            </div>
          ) : null}
        </div>
      </SortableContext>

      <div className="border-t border-slate-200/70 p-2">
        <button
          type="button"
          onClick={() => onAddInColumn(column)}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium text-slate-600 hover:bg-white hover:text-indigo-700 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> Add task
        </button>
      </div>
    </div>
  );
}

export function KanbanBoard({ tasks, selectedDepartmentId = 'all' }) {
  const {
    workflows,
    getWorkflowForDepartment,
    updateTask,
    openCreateTaskModal,
  } = useAppData();

  const [pipelineMode, setPipelineMode] = useState(selectedDepartmentId !== 'all');
  const [activeDragId, setActiveDragId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const deptWorkflow = useMemo(() => {
    if (selectedDepartmentId !== 'all') {
      return getWorkflowForDepartment(selectedDepartmentId);
    }
    return workflows.find((w) => w.isDefault) || workflows[0];
  }, [selectedDepartmentId, getWorkflowForDepartment, workflows]);

  const columns = useMemo(() => {
    if (pipelineMode && deptWorkflow?.statuses?.length) {
      return deptWorkflow.statuses.map((st) => ({
        id: `col-${st.label}`,
        label: st.label,
        targetStatus: st.label,
        category: st.category,
        color: st.color || '#4f46e5',
      }));
    }

    return [
      { id: 'col-pending', label: 'Pending', targetStatus: 'Pending', category: 'pending', color: '#64748b' },
      {
        id: 'col-in_progress',
        label: 'In Progress',
        targetStatus: 'In Progress',
        category: 'in_progress',
        color: '#d97706',
      },
      {
        id: 'col-completed',
        label: 'Completed',
        targetStatus: 'Completed',
        category: 'completed',
        color: '#059669',
      },
    ];
  }, [pipelineMode, deptWorkflow]);

  const tasksByColumn = useMemo(() => {
    const map = {};
    columns.forEach((c) => {
      map[c.id] = [];
    });

    tasks.forEach((task) => {
      if (pipelineMode) {
        const exact = columns.find((c) => c.label.toLowerCase() === task.status?.toLowerCase());
        if (exact) {
          map[exact.id].push(task);
          return;
        }
      }
      const cat = getStatusCategory(task.status, workflows);
      const fallback = columns.find((c) => c.category === cat) || columns[0];
      if (fallback) map[fallback.id].push(task);
    });

    return map;
  }, [tasks, columns, pipelineMode, workflows]);

  const activeDragTask = tasks.find((t) => t.id === activeDragId);

  const handleDragEnd = ({ active, over }) => {
    setActiveDragId(null);
    if (!over) return;

    const draggedTask = tasks.find((t) => t.id === active.id);
    if (!draggedTask) return;

    let targetColumn = columns.find((c) => c.id === over.id);
    if (!targetColumn) {
      const overTask = tasks.find((t) => t.id === over.id);
      if (overTask) {
        if (pipelineMode) {
          targetColumn = columns.find((c) => c.label.toLowerCase() === overTask.status?.toLowerCase());
        } else {
          const cat = getStatusCategory(overTask.status, workflows);
          targetColumn = columns.find((c) => c.category === cat);
        }
      }
    }

    if (!targetColumn) return;

    // Resolve appropriate department workflow status label when moving in standard mode
    let nextStatus = targetColumn.targetStatus;
    if (!pipelineMode) {
      const wf = getWorkflowForDepartment(draggedTask.departmentId);
      const matched = wf?.statuses?.find((s) => s.category === targetColumn.category);
      if (matched) nextStatus = matched.label;
    }

    if (draggedTask.status !== nextStatus) {
      updateTask(draggedTask.id, { status: nextStatus });
    }
  };

  return (
    <div className="space-y-3">
      {/* Workflow Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-slate-600">
          <Workflow className="h-4 w-4 text-indigo-600" />
          <span>
            Board Mode:{' '}
            <strong className="text-slate-900">
              {pipelineMode ? deptWorkflow?.name : 'Universal Statuses (Pending / In Progress / Completed)'}
            </strong>
          </span>
        </div>
        {selectedDepartmentId !== 'all' ? (
          <button
            type="button"
            onClick={() => setPipelineMode((p) => !p)}
            className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100 cursor-pointer"
          >
            {pipelineMode ? 'Switch to Standard Columns' : 'Use Department Pipeline Columns'}
          </button>
        ) : (
          <span className="text-[11px] text-slate-400">
            Tip: Filter by a department (e.g. HR or Marketing) to unlock custom pipeline columns
          </span>
        )}
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={({ active }) => setActiveDragId(active.id)}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-2">
          {columns.map((col) => (
            <KanbanColumn
              key={col.id}
              column={col}
              tasks={tasksByColumn[col.id] || []}
              onAddInColumn={(c) =>
                openCreateTaskModal({
                  status: c.targetStatus,
                  departmentId:
                    selectedDepartmentId !== 'all' ? selectedDepartmentId : undefined,
                })
              }
            />
          ))}
        </div>

        <DragOverlay>
          {activeDragTask ? <KanbanTaskCard task={activeDragTask} isDraggingOverlay /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
