import { useMemo, useState } from 'react';
import {
  getStatusCategory,
  isTaskDueToday,
  isTaskOverdue,
  isTaskUpcoming,
} from '../utils/dateUtils';
import { PRIORITY_CONFIG } from '../utils/permissions';

export const DEFAULT_TASK_FILTERS = {
  search: '',
  status: 'all',
  priority: 'all',
  assigneeId: 'all',
  creatorId: 'all',
  departmentId: 'all',
  projectId: 'all',
  duePreset: 'all', // all | overdue | today | week
  tag: 'all',
  sortBy: 'dueDate', // newest | oldest | dueDate | priority | updated
};

export function useTaskFilters(tasks, workflows = [], initialOverrides = {}) {
  const [filters, setFilters] = useState({ ...DEFAULT_TASK_FILTERS, ...initialOverrides });

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({ ...DEFAULT_TASK_FILTERS, ...initialOverrides });
  };

  const filteredTasks = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const matched = tasks.filter((task) => {
      if (query) {
        const inTitle = task.title?.toLowerCase().includes(query);
        const inDesc = task.description?.toLowerCase().includes(query);
        const inId = task.id?.toLowerCase().includes(query);
        const inTags = (task.tags || []).some((tg) => tg.toLowerCase().includes(query));
        if (!inTitle && !inDesc && !inId && !inTags) return false;
      }

      if (filters.status !== 'all') {
        if (filters.status === '__pending__') {
          if (getStatusCategory(task.status, workflows) !== 'pending') return false;
        } else if (filters.status === '__in_progress__') {
          if (getStatusCategory(task.status, workflows) !== 'in_progress') return false;
        } else if (filters.status === '__completed__') {
          if (getStatusCategory(task.status, workflows) !== 'completed') return false;
        } else if (task.status !== filters.status) {
          return false;
        }
      }

      if (filters.priority !== 'all' && task.priority !== filters.priority) return false;
      if (filters.assigneeId !== 'all' && task.assigneeId !== filters.assigneeId) return false;
      if (filters.creatorId !== 'all' && task.creatorId !== filters.creatorId) return false;
      if (filters.departmentId !== 'all' && task.departmentId !== filters.departmentId) return false;
      if (filters.projectId !== 'all' && task.projectId !== filters.projectId) return false;
      if (filters.tag !== 'all' && !(task.tags || []).includes(filters.tag)) return false;

      if (filters.duePreset === 'overdue' && !isTaskOverdue(task, workflows)) return false;
      if (filters.duePreset === 'today' && !isTaskDueToday(task)) return false;
      if (filters.duePreset === 'week' && !isTaskUpcoming(task, 7, workflows)) return false;

      return true;
    });

    return [...matched].sort((a, b) => {
      switch (filters.sortBy) {
        case 'newest':
          return b.id.localeCompare(a.id);
        case 'oldest':
          return a.id.localeCompare(b.id);
        case 'priority': {
          const rankA = PRIORITY_CONFIG[a.priority]?.rank || 0;
          const rankB = PRIORITY_CONFIG[b.priority]?.rank || 0;
          return rankB - rankA;
        }
        case 'updated':
          return (b.updatedAt || '').localeCompare(a.updatedAt || '');
        case 'dueDate':
        default:
          return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31');
      }
    });
  }, [tasks, workflows, filters]);

  return {
    filters,
    setFilters,
    updateFilter,
    resetFilters,
    filteredTasks,
  };
}
