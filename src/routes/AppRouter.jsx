import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLE_HOME_PATHS } from '../utils/permissions';

import { AuthLayout } from '../layouts/AuthLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { LeaderLayout } from '../layouts/LeaderLayout';
import { MemberLayout } from '../layouts/MemberLayout';

import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';

import { AdminOverview } from '../pages/admin/AdminOverview';
import { UserManagementPage } from '../pages/admin/UserManagementPage';
import { OrganizationSettingsPage } from '../pages/admin/OrganizationSettingsPage';
import { ReportsPage } from '../pages/admin/ReportsPage';

import { LeaderOverview } from '../pages/leader/LeaderOverview';
import { TeamMembersPage } from '../pages/leader/TeamMembersPage';

import { MemberOverview } from '../pages/member/MemberOverview';
import { ProfilePage } from '../pages/member/ProfilePage';

import { TasksHubPage } from '../pages/shared/TasksHubPage';
import { WorkspacesPage } from '../pages/shared/WorkspacesPage';
import { TeamsPage } from '../pages/shared/TeamsPage';
import { CalendarPage } from '../pages/shared/CalendarPage';
import { NotificationsPage } from '../pages/shared/NotificationsPage';
import { TemplatesPage } from '../pages/shared/TemplatesPage';
import { SettingsPage } from '../pages/shared/SettingsPage';

function RootRedirect() {
  const { user, isAuthenticated, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME_PATHS[user?.role] || '/admin/overview'} replace />;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootRedirect />} />

        {/* Authentication Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Admin Role Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<AdminOverview />} />
          <Route path="users" element={<UserManagementPage />} />
          <Route path="teams" element={<TeamsPage />} />
          <Route path="workspaces" element={<WorkspacesPage />} />
          <Route
            path="tasks"
            element={
              <TasksHubPage
                scope="workspace"
                title="All Organization Tasks"
                description="Monitor, filter, and manage tasks across every department in the active workspace."
              />
            }
          />
          <Route
            path="personal"
            element={
              <TasksHubPage
                scope="personal"
                title="Personal Tasks"
                description="Your private goals, daily reminders, and executive action items."
              />
            }
          />
          <Route path="templates" element={<TemplatesPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="settings" element={<OrganizationSettingsPage />} />
        </Route>

        {/* Team Leader Role Routes */}
        <Route path="/leader" element={<LeaderLayout />}>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<LeaderOverview />} />
          <Route
            path="my-tasks"
            element={
              <TasksHubPage
                scope="my"
                title="My Tasks"
                description="Deliverables assigned directly to you across List, Kanban, Calendar, Timeline, and Table views."
              />
            }
          />
          <Route
            path="team-tasks"
            element={
              <TasksHubPage
                scope="team"
                title="Team Tasks"
                description="Coordinate, review, and balance your team's active work across departments."
                defaultView="kanban"
              />
            }
          />
          <Route path="workspaces" element={<WorkspacesPage />} />
          <Route path="members" element={<TeamMembersPage />} />
          <Route
            path="calendar"
            element={<CalendarPage scope="workspace" title="Team Schedule Calendar" />}
          />
          <Route path="reports" element={<ReportsPage />} />
          <Route
            path="personal"
            element={
              <TasksHubPage
                scope="personal"
                title="Personal Tasks"
                description="Your personal goals, notes, and daily reminders."
              />
            }
          />
          <Route path="templates" element={<TemplatesPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Team Member Role Routes */}
        <Route path="/member" element={<MemberLayout />}>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<MemberOverview />} />
          <Route
            path="tasks"
            element={
              <TasksHubPage
                scope="my"
                title="My Tasks"
                description="Stay focused on your assigned deliverables across List, Kanban, Calendar, Timeline, and Table views."
              />
            }
          />
          <Route
            path="calendar"
            element={<CalendarPage scope="my" title="My Schedule Calendar" />}
          />
          <Route
            path="assigned"
            element={
              <TasksHubPage
                scope="assigned"
                title="Assigned Work"
                description="All active tasks assigned to or created by you."
                defaultView="kanban"
              />
            }
          />
          <Route
            path="personal"
            element={
              <TasksHubPage
                scope="personal"
                title="Personal Tasks"
                description="Manage your daily personal to-do lists, goals, and reminders."
              />
            }
          />
          <Route path="templates" element={<TemplatesPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
