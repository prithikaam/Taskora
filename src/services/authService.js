import apiClient, { IS_MOCK_MODE } from './apiClient';
import { INITIAL_USERS } from '../data/mockData';

export const authService = {
  async login({ email, password }) {
    if (IS_MOCK_MODE) {
      const normalized = (email || '').trim().toLowerCase();
      const matched =
        INITIAL_USERS.find((u) => u.email.toLowerCase() === normalized) || INITIAL_USERS[0];
      if (!password || password.length < 4) {
        throw { success: false, status: 400, message: 'Password must be at least 4 characters.' };
      }
      return {
        success: true,
        user: matched,
        token: `demo-session-${matched.id}`,
      };
    }
    return apiClient.post('/auth/login', { email, password });
  },

  async register({ name, email, password, role = 'member', departmentId }) {
    if (IS_MOCK_MODE) {
      return {
        success: true,
        user: {
          id: `user-${Date.now()}`,
          name,
          email,
          role,
          title: role === 'admin' ? 'Organization Admin' : role === 'leader' ? 'Team Leader' : 'Team Member',
          departmentId: departmentId || 'dept-ops',
          workspaceIds: ['ws-1', 'ws-3'],
          avatarColor: '#4338ca',
          status: 'Active',
          location: 'Remote',
          joinedAt: new Date().toISOString().slice(0, 10),
        },
        token: `demo-session-${Date.now()}`,
      };
    }
    return apiClient.post('/auth/register', { name, email, password, role, departmentId });
  },

  async getCurrentSession() {
    if (IS_MOCK_MODE) {
      return { success: true };
    }
    return apiClient.get('/auth/me');
  },

  async logout() {
    sessionStorage.removeItem('taskora_access_token');
    if (IS_MOCK_MODE) {
      return { success: true };
    }
    return apiClient.post('/auth/logout');
  },
};
