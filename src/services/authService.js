import apiClient, { IS_AUTH_MOCK_MODE } from './apiClient';
import { INITIAL_USERS } from '../data/mockData';

export const authService = {
  async login({ email, password }) {
    if (IS_AUTH_MOCK_MODE) {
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
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },

  async register({ name, email, password, role = 'member', departmentId }) {
    if (IS_AUTH_MOCK_MODE) {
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
    const response = await apiClient.post('/auth/register', {
      name,
      email,
      password,
      role,
      departmentId,
    });
    return response.data;
  },

  async getCurrentSession() {
    if (IS_AUTH_MOCK_MODE) {
      return { success: true };
    }
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  async logout() {
    if (IS_AUTH_MOCK_MODE) {
      sessionStorage.removeItem('taskora_access_token');
      return { success: true };
    }
    try {
      return await apiClient.post('/auth/logout');
    } finally {
      sessionStorage.removeItem('taskora_access_token');
    }
  },
};
