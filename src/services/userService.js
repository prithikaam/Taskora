import apiClient, { IS_MOCK_MODE } from './apiClient';

export const userService = {
  async getUsers(params = {}) {
    if (IS_MOCK_MODE) return { success: true, data: [] };
    return apiClient.get('/users', { params });
  },

  async createUser(payload) {
    if (IS_MOCK_MODE) return { success: true, data: payload };
    return apiClient.post('/users', payload);
  },

  async updateUser(userId, updates) {
    if (IS_MOCK_MODE) return { success: true, data: { id: userId, ...updates } };
    return apiClient.patch(`/users/${userId}`, updates);
  },

  async updateUserRole(userId, role) {
    if (IS_MOCK_MODE) return { success: true, data: { id: userId, role } };
    return apiClient.patch(`/users/${userId}/role`, { role });
  },

  async deleteUser(userId) {
    if (IS_MOCK_MODE) return { success: true, id: userId };
    return apiClient.delete(`/users/${userId}`);
  },
};
