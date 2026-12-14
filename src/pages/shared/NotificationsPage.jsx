import React, { useMemo, useState } from 'react';
import {
  Bell,
  CheckCheck,
  Clock,
  MessageSquare,
  UserPlus,
  AlertOctagon,
  CheckCircle2,
  FolderPlus,
} from 'lucide-react';
import { useAppData } from '../../context/AppDataContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { formatRelativeTimestamp } from '../../utils/dateUtils';
import { cn } from '../../utils/cn';

const CATEGORY_META = {
  assignment: { label: 'Assignments', icon: UserPlus, cls: 'bg-indigo-50 text-indigo-600' },
  deadline: { label: 'Deadlines', icon: Clock, cls: 'bg-red-50 text-red-600' },
  comment: { label: 'Comments', icon: MessageSquare, cls: 'bg-violet-50 text-violet-600' },
  completed: { label: 'Completed', icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-600' },
  priority: { label: 'Priority Alerts', icon: AlertOctagon, cls: 'bg-amber-50 text-amber-600' },
  project: { label: 'Projects', icon: FolderPlus, cls: 'bg-sky-50 text-sky-600' },
};

export function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead, setActiveTaskId } =
    useAppData();
  const [tab, setTab] = useState('all'); // all | unread | assignment | deadline | comment | priority

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (tab === 'unread') return !n.read;
      if (tab !== 'all' && n.category !== tab) return false;
      return true;
    });
  }, [notifications, tab]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Communication' }, { label: 'Notification Center' }]}
        title="Notification Center"
        description="Track task assignments, approaching deadlines, priority escalations, and comments."
        actions={
          unreadCount > 0 ? (
            <Button variant="secondary" size="sm" onClick={markAllNotificationsRead}>
              <CheckCheck className="h-3.5 w-3.5" /> Mark All Read ({unreadCount})
            </Button>
          ) : null
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'all', label: 'All' },
          { id: 'unread', label: `Unread (${unreadCount})` },
          { id: 'assignment', label: 'Assignments' },
          { id: 'deadline', label: 'Deadlines' },
          { id: 'comment', label: 'Comments' },
          { id: 'priority', label: 'Priority Changes' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
              tab === item.id
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-12 text-center">
            <Bell className="mx-auto h-7 w-7 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-700">No notifications in this view</p>
          </div>
        ) : (
          filtered.map((n) => {
            const meta = CATEGORY_META[n.category] || CATEGORY_META.assignment;
            const Icon = meta.icon;
            return (
              <div
                key={n.id}
                className={cn(
                  'flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between',
                  !n.read && 'bg-indigo-50/35'
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                      meta.cls
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                      {!n.read ? (
                        <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          New
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {meta.label} · {formatRelativeTimestamp(n.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {n.taskId ? (
                    <Button
                      variant="secondary"
                      size="xs"
                      onClick={() => {
                        markNotificationRead(n.id);
                        setActiveTaskId(n.taskId);
                      }}
                    >
                      Open Task
                    </Button>
                  ) : null}
                  {!n.read ? (
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => markNotificationRead(n.id)}
                    >
                      Mark Read
                    </Button>
                  ) : null}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
