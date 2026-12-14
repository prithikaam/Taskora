import React from 'react';
import { Search, SlidersHorizontal, X, ArrowUpDown } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';

export function TaskFilterBar({ filters, updateFilter, resetFilters, resultCount }) {
  const {
    departments,
    projects,
    users,
    priorities,
    tags,
    activeWorkspaceId,
  } = useAppData();

  const wsDepartments = departments.filter((d) => d.workspaceId === activeWorkspaceId);
  const wsProjects = projects.filter((p) => p.workspaceId === activeWorkspaceId && !p.archived);

  const hasActiveFilters =
    filters.search !== '' ||
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.assigneeId !== 'all' ||
    filters.creatorId !== 'all' ||
    filters.departmentId !== 'all' ||
    filters.projectId !== 'all' ||
    filters.duePreset !== 'all' ||
    filters.tag !== 'all';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-3">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => updateFilter('search', e.target.value)}
            placeholder="Filter tasks by title, ID, description, or tag..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        {/* Sort & Result Counter */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 tabular-nums">
            Showing <strong className="text-slate-800">{resultCount}</strong> tasks
          </span>
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={filters.sortBy}
              onChange={(e) => updateFilter('sortBy', e.target.value)}
              aria-label="Sort tasks"
              className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none"
            >
              <option value="dueDate">Sort: Due Date</option>
              <option value="priority">Sort: Priority</option>
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="updated">Sort: Recently Updated</option>
            </select>
          </div>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-3 w-3" /> Reset
            </button>
          ) : null}
        </div>
      </div>

      {/* Filter Selectors */}
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
          <SlidersHorizontal className="h-3 w-3" /> Filters
        </span>

        <select
          value={filters.status}
          onChange={(e) => updateFilter('status', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">Status: All</option>
          <option value="__pending__">Pending Stage</option>
          <option value="__in_progress__">In Progress Stage</option>
          <option value="__completed__">Completed Stage</option>
        </select>

        <select
          value={filters.priority}
          onChange={(e) => updateFilter('priority', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">Priority: All</option>
          {priorities.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          value={filters.departmentId}
          onChange={(e) => updateFilter('departmentId', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">Department: All</option>
          {(wsDepartments.length > 0 ? wsDepartments : departments).map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          value={filters.projectId}
          onChange={(e) => updateFilter('projectId', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">Project: All</option>
          {wsProjects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          value={filters.assigneeId}
          onChange={(e) => updateFilter('assigneeId', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">Assignee: Anyone</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>

        <select
          value={filters.creatorId}
          onChange={(e) => updateFilter('creatorId', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">Creator: Anyone</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              Created by {u.name}
            </option>
          ))}
        </select>

        <select
          value={filters.duePreset}
          onChange={(e) => updateFilter('duePreset', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">Due Date: Any</option>
          <option value="overdue">Overdue Only</option>
          <option value="today">Due Today</option>
          <option value="week">Next 7 Days</option>
        </select>

        <select
          value={filters.tag}
          onChange={(e) => updateFilter('tag', e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="all">Tag: All</option>
          {tags.map((tg) => (
            <option key={tg} value={tg}>
              #{tg}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
