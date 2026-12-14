import React from 'react';
import { Activity } from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { formatRelativeTimestamp } from '../../utils/dateUtils';
import { Avatar } from '../common/Avatar';

export function RecentActivityFeed({ tasks, title = 'Recent Organization Activity', maxItems = 6 }) {
  const { users, setActiveTaskId } = useAppData();

  const items = tasks
    .flatMap((task) =>
      (task.activity || []).map((act) => ({
        ...act,
        taskId: task.id,
        taskTitle: task.title,
      }))
    )
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, maxItems);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="mb-3 flex items-center gap-2">
        <Activity className="h-4 w-4 text-violet-600" />
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      </div>

      {items.length === 0 ? (
        <p className="py-8 text-center text-xs text-slate-500">No recent task activity recorded.</p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const actor = users.find((u) => u.id === item.actorId);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTaskId(item.taskId)}
                className="flex w-full items-start gap-2.5 rounded-lg p-1.5 -mx-1.5 text-left hover:bg-slate-50 cursor-pointer"
              >
                <Avatar
                  name={actor?.name || 'System'}
                  color={actor?.avatarColor || '#64748b'}
                  size="xs"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-slate-700 leading-snug">
                    <span className="font-semibold text-slate-900">{actor?.name || 'Member'}</span>{' '}
                    {item.action}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] font-medium text-indigo-700">
                    {item.taskId} · {item.taskTitle}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] text-slate-400">
                  {formatRelativeTimestamp(item.createdAt)}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
