import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { useAuth } from '../../context/AuthContext';
import { formatRelativeTimestamp } from '../../utils/dateUtils';
import { cn } from '../../utils/cn';

const CATEGORY_ICON = {
  assignment: { icon: UserPlus, cls: 'bg-indigo-50 text-indigo-600' },
  deadline: { icon: Clock, cls: 'bg-red-50 text-red-600' },
  comment: { icon: MessageSquare, cls: 'bg-violet-50 text-violet-600' },
  completed: { icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-600' },
  priority: { icon: AlertOctagon, cls: 'bg-amber-50 text-amber-600' },
  project: { icon: FolderPlus, cls: 'bg-sky-50 text-sky-600' },
};

export function NotificationPopover() {
  const { notifications, markNotificationRead, markAllNotificationsRead, setActiveTaskId } =
    useAppData();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const rolePrefix = user?.role === 'admin' ? '/admin' : user?.role === 'leader' ? '/leader' : '/member';

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-label="Open notifications"
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white tabular-nums">
            {unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-80 sm:w-96 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-slate-900">Notifications</h3>
              {unreadCount > 0 ? (
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                  {unreadCount} unread
                </span>
              ) : null}
            </div>
            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 hover:text-indigo-800 cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            ) : null}
          </div>

          <div className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">You are all caught up.</div>
            ) : (
              notifications.slice(0, 6).map((notif) => {
                const meta = CATEGORY_ICON[notif.category] || CATEGORY_ICON.assignment;
                const Icon = meta.icon;
                return (
                  <button
                    key={notif.id}
                    type="button"
                    onClick={() => {
                      markNotificationRead(notif.id);
                      if (notif.taskId) setActiveTaskId(notif.taskId);
                      setOpen(false);
                    }}
                    className={cn(
                      'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 cursor-pointer',
                      !notif.read && 'bg-indigo-50/30'
                    )}
                  >
                    <div
                      className={cn(
                        'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                        meta.cls
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-semibold text-slate-900">{notif.title}</p>
                        {!notif.read ? (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                        ) : null}
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{notif.message}</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {formatRelativeTimestamp(notif.createdAt)}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-center">
            <button
              type="button"
              onClick={() => {
                navigate(`${rolePrefix}/notifications`);
                setOpen(false);
              }}
              className="text-xs font-semibold text-indigo-700 hover:text-indigo-800 cursor-pointer"
            >
              View full Notification Center
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
