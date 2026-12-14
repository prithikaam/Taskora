import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CUSTOM_FIELDS,
  INITIAL_DEPARTMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PRIORITIES,
  INITIAL_PROJECTS,
  INITIAL_TAGS,
  INITIAL_TASKS,
  INITIAL_TEAMS,
  INITIAL_TEMPLATES,
  INITIAL_USERS,
  INITIAL_WORKFLOWS,
  INITIAL_WORKSPACES,
} from '../data/mockData';
import { taskService } from '../services/taskService';
import { projectService } from '../services/projectService';
import { teamService } from '../services/teamService';
import { userService } from '../services/userService';
import { notificationService } from '../services/notificationService';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const STORE_KEY = 'taskora_enterprise_store_v1';
const AppDataContext = createContext(null);

function loadInitialStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.tasks) && Array.isArray(parsed.workspaces)) {
        return parsed;
      }
    }
  } catch {
    // fallback to seed data
  }
  return {
    workspaces: INITIAL_WORKSPACES,
    activeWorkspaceId: 'ws-1',
    departments: INITIAL_DEPARTMENTS,
    workflows: INITIAL_WORKFLOWS,
    customFields: INITIAL_CUSTOM_FIELDS,
    priorities: INITIAL_PRIORITIES,
    tags: INITIAL_TAGS,
    templates: INITIAL_TEMPLATES,
    users: INITIAL_USERS,
    teams: INITIAL_TEAMS,
    projects: INITIAL_PROJECTS,
    tasks: INITIAL_TASKS,
    notifications: INITIAL_NOTIFICATIONS,
  };
}

export function AppDataProvider({ children }) {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [store, setStore] = useState(loadInitialStore);
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [taskModal, setTaskModal] = useState({ open: false, initialValues: null, editingTask: null });
  const [commandSearchOpen, setCommandSearchOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch {
      // ignore storage quota
    }
  }, [store]);

  const activeWorkspace =
    store.workspaces.find((w) => w.id === store.activeWorkspaceId) || store.workspaces[0];

  const switchWorkspace = useCallback(
    (workspaceId) => {
      setStore((prev) => ({ ...prev, activeWorkspaceId: workspaceId }));
      const ws = store.workspaces.find((w) => w.id === workspaceId);
      if (ws) {
        addToast({ title: `Switched workspace to ${ws.name}`, variant: 'info' });
      }
    },
    [store.workspaces, addToast]
  );

  const createWorkspace = useCallback(
    (payload) => {
      const id = `ws-${Date.now()}`;
      const ws = {
        id,
        name: payload.name,
        code: (payload.code || payload.name.slice(0, 3)).toUpperCase(),
        description: payload.description || 'Custom department & team workspace.',
        plan: payload.plan || 'Business',
        color: payload.color || '#4338ca',
      };
      setStore((prev) => ({
        ...prev,
        workspaces: [...prev.workspaces, ws],
        activeWorkspaceId: id,
      }));
      addToast({ title: `Workspace "${ws.name}" created`, variant: 'success' });
      return ws;
    },
    [addToast]
  );

  const getWorkflowForDepartment = useCallback(
    (departmentId) => {
      const dept = store.departments.find((d) => d.id === departmentId);
      if (dept?.workflowId) {
        const wf = store.workflows.find((w) => w.id === dept.workflowId);
        if (wf) return wf;
      }
      return store.workflows.find((w) => w.isDefault) || store.workflows[0];
    },
    [store.departments, store.workflows]
  );

  const createDepartment = useCallback(
    (payload) => {
      const dept = {
        id: `dept-${Date.now()}`,
        workspaceId: payload.workspaceId || store.activeWorkspaceId,
        name: payload.name,
        color: payload.color || '#4f46e5',
        workflowId: payload.workflowId || 'wf-default',
        icon: payload.icon || 'FolderKanban',
      };
      setStore((prev) => ({ ...prev, departments: [...prev.departments, dept] }));
      addToast({ title: `Department "${dept.name}" added`, variant: 'success' });
      return dept;
    },
    [store.activeWorkspaceId, addToast]
  );

  const createWorkflow = useCallback(
    (payload) => {
      const wf = {
        id: `wf-${Date.now()}`,
        name: payload.name,
        departmentId: payload.departmentId || null,
        isDefault: false,
        statuses: payload.statuses || [
          { id: `st-${Date.now()}-1`, label: 'Pending', category: 'pending', color: '#64748b' },
          { id: `st-${Date.now()}-2`, label: 'In Progress', category: 'in_progress', color: '#d97706' },
          { id: `st-${Date.now()}-3`, label: 'Completed', category: 'completed', color: '#059669' },
        ],
      };
      setStore((prev) => ({ ...prev, workflows: [...prev.workflows, wf] }));
      addToast({ title: `Workflow "${wf.name}" saved`, variant: 'success' });
      return wf;
    },
    [addToast]
  );

  const updateWorkflow = useCallback(
    (workflowId, updates) => {
      setStore((prev) => ({
        ...prev,
        workflows: prev.workflows.map((w) => (w.id === workflowId ? { ...w, ...updates } : w)),
      }));
      addToast({ title: 'Workflow configuration updated', variant: 'success' });
    },
    [addToast]
  );

  const addCustomField = useCallback(
    (field) => {
      const next = { id: `cf-${Date.now()}`, ...field };
      setStore((prev) => ({ ...prev, customFields: [...prev.customFields, next] }));
      addToast({ title: `Custom field "${next.name}" added`, variant: 'success' });
    },
    [addToast]
  );

  const deleteCustomField = useCallback((fieldId) => {
    setStore((prev) => ({
      ...prev,
      customFields: prev.customFields.filter((f) => f.id !== fieldId),
    }));
  }, []);

  const addTag = useCallback((tag) => {
    const trimmed = tag.trim();
    if (!trimmed) return;
    setStore((prev) => ({
      ...prev,
      tags: prev.tags.includes(trimmed) ? prev.tags : [...prev.tags, trimmed],
    }));
  }, []);

  const addPriority = useCallback(
    (label) => {
      const trimmed = label.trim();
      if (!trimmed) return;
      setStore((prev) => ({
        ...prev,
        priorities: prev.priorities.includes(trimmed) ? prev.priorities : [...prev.priorities, trimmed],
      }));
      addToast({ title: `Priority option "${trimmed}" added`, variant: 'success' });
    },
    [addToast]
  );

  const createTemplate = useCallback(
    (tpl) => {
      const next = { id: `tpl-${Date.now()}`, ...tpl };
      setStore((prev) => ({ ...prev, templates: [...prev.templates, next] }));
      addToast({ title: `Template "${next.name}" created`, variant: 'success' });
      return next;
    },
    [addToast]
  );

  const pushNotification = useCallback((notif) => {
    setStore((prev) => ({
      ...prev,
      notifications: [
        {
          id: `notif-${Date.now()}`,
          read: false,
          createdAt: new Date().toISOString(),
          ...notif,
        },
        ...prev.notifications,
      ],
    }));
  }, []);

  const createTask = useCallback(
    async (payload) => {
      const actorId = user?.id || 'user-admin';
      const num = 121 + store.tasks.length;
      const newTask = {
        id: `TASK-${num}`,
        title: payload.title,
        description: payload.description || '',
        workspaceId: payload.workspaceId || store.activeWorkspaceId,
        departmentId: payload.departmentId || 'dept-ops',
        projectId: payload.projectId || '',
        teamId: payload.teamId || '',
        assigneeId: payload.assigneeId || actorId,
        creatorId: actorId,
        startDate: payload.startDate || new Date().toISOString().slice(0, 10),
        dueDate: payload.dueDate || new Date().toISOString().slice(0, 10),
        priority: payload.priority || 'Medium',
        status: payload.status || 'Pending',
        tags: payload.tags || [],
        customFields: payload.customFields || {},
        subtasks: payload.subtasks || [],
        checklist: payload.checklist || [],
        attachments: payload.attachments || [],
        comments: [],
        activity: [
          {
            id: `act-${Date.now()}`,
            actorId,
            action: `created task "${payload.title}"`,
            createdAt: new Date().toISOString(),
          },
        ],
        updatedAt: new Date().toISOString(),
      };

      await taskService.createTask(newTask);
      setStore((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));

      if (newTask.assigneeId && newTask.assigneeId !== actorId) {
        pushNotification({
          recipientRole: 'all',
          userId: newTask.assigneeId,
          category: 'assignment',
          title: 'You have been assigned a new task',
          message: `${user?.name || 'Someone'} assigned "${newTask.title}" to you.`,
          taskId: newTask.id,
        });
      }

      addToast({ title: `Task ${newTask.id} created`, description: newTask.title, variant: 'success' });
      return newTask;
    },
    [user, store.tasks.length, store.activeWorkspaceId, pushNotification, addToast]
  );

  const updateTask = useCallback(
    async (taskId, updates, activityLabel) => {
      const actorId = user?.id || 'user-admin';
      await taskService.updateTask(taskId, updates);
      setStore((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const nextActivity = [...(t.activity || [])];
          if (activityLabel) {
            nextActivity.unshift({
              id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              actorId,
              action: activityLabel,
              createdAt: new Date().toISOString(),
            });
          } else if (updates.status && updates.status !== t.status) {
            nextActivity.unshift({
              id: `act-${Date.now()}`,
              actorId,
              action: `changed status from ${t.status} to ${updates.status}`,
              createdAt: new Date().toISOString(),
            });
          } else if (updates.priority && updates.priority !== t.priority) {
            nextActivity.unshift({
              id: `act-${Date.now()}`,
              actorId,
              action: `updated priority to ${updates.priority}`,
              createdAt: new Date().toISOString(),
            });
          } else if (updates.assigneeId && updates.assigneeId !== t.assigneeId) {
            const target = prev.users.find((u) => u.id === updates.assigneeId);
            nextActivity.unshift({
              id: `act-${Date.now()}`,
              actorId,
              action: `reassigned task to ${target?.name || 'team member'}`,
              createdAt: new Date().toISOString(),
            });
          }
          return {
            ...t,
            ...updates,
            activity: nextActivity,
            updatedAt: new Date().toISOString(),
          };
        }),
      }));
    },
    [user]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      await taskService.deleteTask(taskId);
      setStore((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      }));
      if (activeTaskId === taskId) setActiveTaskId(null);
      addToast({ title: `Task ${taskId} deleted`, variant: 'info' });
    },
    [activeTaskId, addToast]
  );

  const duplicateTask = useCallback(
    async (taskId) => {
      const source = store.tasks.find((t) => t.id === taskId);
      if (!source) return null;
      return createTask({
        ...source,
        title: `${source.title} (Copy)`,
        status: getWorkflowForDepartment(source.departmentId)?.statuses?.[0]?.label || 'Pending',
        subtasks: (source.subtasks || []).map((s, idx) => ({ ...s, id: `sub-${Date.now()}-${idx}`, completed: false })),
        checklist: (source.checklist || []).map((c, idx) => ({ ...c, id: `chk-${Date.now()}-${idx}`, checked: false })),
      });
    },
    [store.tasks, createTask, getWorkflowForDepartment]
  );

  const bulkUpdateTasks = useCallback(
    (taskIds, updates) => {
      setStore((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          taskIds.includes(t.id) ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
        ),
      }));
      addToast({ title: `Updated ${taskIds.length} selected tasks`, variant: 'success' });
    },
    [addToast]
  );

  const bulkDeleteTasks = useCallback(
    (taskIds) => {
      setStore((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => !taskIds.includes(t.id)),
      }));
      addToast({ title: `Deleted ${taskIds.length} tasks`, variant: 'info' });
    },
    [addToast]
  );

  const addTaskComment = useCallback(
    async (taskId, text) => {
      const actorId = user?.id || 'user-admin';
      const comment = {
        id: `com-${Date.now()}`,
        authorId: actorId,
        text,
        createdAt: new Date().toISOString(),
      };
      await taskService.addComment(taskId, comment);
      setStore((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                comments: [...(t.comments || []), comment],
                activity: [
                  {
                    id: `act-${Date.now()}`,
                    actorId,
                    action: 'added a comment',
                    createdAt: new Date().toISOString(),
                  },
                  ...(t.activity || []),
                ],
                updatedAt: new Date().toISOString(),
              }
            : t
        ),
      }));
    },
    [user]
  );

  const createProject = useCallback(
    async (payload) => {
      const next = {
        id: `proj-${Date.now()}`,
        workspaceId: payload.workspaceId || store.activeWorkspaceId,
        archived: false,
        milestones: payload.milestones || [],
        memberIds: payload.memberIds || [user?.id || 'user-admin'],
        ...payload,
      };
      await projectService.createProject(next);
      setStore((prev) => ({ ...prev, projects: [next, ...prev.projects] }));
      addToast({ title: `Project "${next.name}" created`, variant: 'success' });
      return next;
    },
    [store.activeWorkspaceId, user, addToast]
  );

  const updateProject = useCallback(
    async (projectId, updates) => {
      await projectService.updateProject(projectId, updates);
      setStore((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === projectId ? { ...p, ...updates } : p)),
      }));
      addToast({ title: 'Project updated', variant: 'success' });
    },
    [addToast]
  );

  const archiveProject = useCallback(
    async (projectId, archived = true) => {
      await projectService.archiveProject(projectId, archived);
      setStore((prev) => ({
        ...prev,
        projects: prev.projects.map((p) => (p.id === projectId ? { ...p, archived } : p)),
      }));
      addToast({ title: archived ? 'Project archived' : 'Project restored', variant: 'info' });
    },
    [addToast]
  );

  const createTeam = useCallback(
    async (payload) => {
      const next = {
        id: `team-${Date.now()}`,
        workspaceId: payload.workspaceId || store.activeWorkspaceId,
        memberIds: payload.memberIds || [],
        ...payload,
      };
      await teamService.createTeam(next);
      setStore((prev) => ({ ...prev, teams: [...prev.teams, next] }));
      addToast({ title: `Team "${next.name}" created`, variant: 'success' });
      return next;
    },
    [store.activeWorkspaceId, addToast]
  );

  const updateTeam = useCallback(
    async (teamId, updates) => {
      await teamService.updateTeam(teamId, updates);
      setStore((prev) => ({
        ...prev,
        teams: prev.teams.map((tm) => (tm.id === teamId ? { ...tm, ...updates } : tm)),
      }));
      addToast({ title: 'Team details updated', variant: 'success' });
    },
    [addToast]
  );

  const deleteTeam = useCallback(
    async (teamId) => {
      await teamService.deleteTeam(teamId);
      setStore((prev) => ({ ...prev, teams: prev.teams.filter((t) => t.id !== teamId) }));
      addToast({ title: 'Team removed', variant: 'info' });
    },
    [addToast]
  );

  const createUser = useCallback(
    async (payload) => {
      const next = {
        id: `user-${Date.now()}`,
        avatarColor: '#4338ca',
        status: 'Active',
        workspaceIds: ['ws-1'],
        joinedAt: new Date().toISOString().slice(0, 10),
        ...payload,
      };
      await userService.createUser(next);
      setStore((prev) => ({ ...prev, users: [...prev.users, next] }));
      addToast({ title: `User account for ${next.name} created`, variant: 'success' });
      return next;
    },
    [addToast]
  );

  const updateUser = useCallback(
    async (userId, updates) => {
      await userService.updateUser(userId, updates);
      setStore((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, ...updates } : u)),
      }));
      addToast({ title: 'User record updated', variant: 'success' });
    },
    [addToast]
  );

  const deleteUser = useCallback(
    async (userId) => {
      await userService.deleteUser(userId);
      setStore((prev) => ({ ...prev, users: prev.users.filter((u) => u.id !== userId) }));
      addToast({ title: 'User removed from organization', variant: 'info' });
    },
    [addToast]
  );

  const markNotificationRead = useCallback(async (notifId) => {
    await notificationService.markAsRead(notifId);
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    await notificationService.markAllAsRead(user?.id);
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    addToast({ title: 'All notifications marked as read', variant: 'info' });
  }, [user, addToast]);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORE_KEY);
    setStore(loadInitialStore());
    addToast({ title: 'Demo workspace data reset to defaults', variant: 'info' });
  }, [addToast]);

  const openCreateTaskModal = useCallback((initialValues = null) => {
    setTaskModal({ open: true, initialValues, editingTask: null });
  }, []);

  const openEditTaskModal = useCallback((task) => {
    setTaskModal({ open: true, initialValues: null, editingTask: task });
  }, []);

  const closeTaskModal = useCallback(() => {
    setTaskModal({ open: false, initialValues: null, editingTask: null });
  }, []);

  return (
    <AppDataContext.Provider
      value={{
        ...store,
        activeWorkspace,
        activeTaskId,
        setActiveTaskId,
        taskModal,
        openCreateTaskModal,
        openEditTaskModal,
        closeTaskModal,
        commandSearchOpen,
        setCommandSearchOpen,
        switchWorkspace,
        createWorkspace,
        createDepartment,
        getWorkflowForDepartment,
        createWorkflow,
        updateWorkflow,
        addCustomField,
        deleteCustomField,
        addTag,
        addPriority,
        createTemplate,
        createTask,
        updateTask,
        deleteTask,
        duplicateTask,
        bulkUpdateTasks,
        bulkDeleteTasks,
        addTaskComment,
        createProject,
        updateProject,
        archiveProject,
        createTeam,
        updateTeam,
        deleteTeam,
        createUser,
        updateUser,
        deleteUser,
        markNotificationRead,
        markAllNotificationsRead,
        pushNotification,
        resetDemoData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
