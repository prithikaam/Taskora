import React, { useState } from 'react';
import { Save, Bell, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { RoleBadge } from '../../components/common/Badge';

export function SettingsPage() {
  const { user, updateCurrentUserProfile } = useAuth();
  const { addToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [title, setTitle] = useState(user?.title || '');
  const [location, setLocation] = useState(user?.location || '');
  const [prefs, setPrefs] = useState({
    taskAssignments: true,
    deadlineReminders: true,
    commentMentions: true,
    weeklyDigest: false,
  });

  const handleSave = (e) => {
    e.preventDefault();
    updateCurrentUserProfile({ name, title, location });
    addToast({ title: 'Workspace preferences saved', variant: 'success' });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        breadcrumbs={[{ label: 'Preferences' }, { label: 'Settings' }]}
        title="Account & Notification Settings"
        description="Manage your profile details, notification triggers, and regional display preferences."
      />

      <form
        onSubmit={handleSave}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">Profile Information</h2>
          </div>
          <RoleBadge role={user?.role} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Job Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Work Email</label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Location / Campus</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4 space-y-2.5">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-violet-600" />
            <h3 className="text-sm font-semibold text-slate-900">Notification Alerts</h3>
          </div>
          {[
            { key: 'taskAssignments', label: 'New task assigned or reassigned to me' },
            { key: 'deadlineReminders', label: 'Approaching due date & overdue alerts' },
            { key: 'commentMentions', label: 'Comments & @mentions on my tasks' },
            { key: 'weeklyDigest', label: 'Weekly productivity summary digest' },
          ].map((item) => (
            <label key={item.key} className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={prefs[item.key]}
                onChange={(e) => setPrefs((p) => ({ ...p, [item.key]: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-indigo-600"
              />
              {item.label}
            </label>
          ))}
        </div>

        <div className="flex justify-end pt-2">
          <Button type="submit" size="sm">
            <Save className="h-3.5 w-3.5" /> Save Preferences
          </Button>
        </div>
      </form>
    </div>
  );
}
