import apiClient, { IS_MOCK_MODE } from './apiClient';

export const taskService = {
  async getTasks(params = {}) {
    if (IS_MOCK_MODE) {
      return { success: true, data: [], meta: { source: 'local-state' } };
    }
    return apiClient.get('/tasks', { params });
  },

  async getTaskById(taskId) {
    if (IS_MOCK_MODE) {
      return { success: true, data: { id: taskId } };
    }
    return apiClient.get(`/tasks/${taskId}`);
  },

  async createTask(payload) {
    if (IS_MOCK_MODE) {
      return { success: true, data: payload };
    }
    return apiClient.post('/tasks', payload);
  },

  async updateTask(taskId, updates) {
    if (IS_MOCK_MODE) {
      return { success: true, data: { id: taskId, ...updates } };
    }
    return apiClient.patch(`/tasks/${taskId}`, updates);
  },

  async deleteTask(taskId) {
    if (IS_MOCK_MODE) {
      return { success: true, id: taskId };
    }
    return apiClient.delete(`/tasks/${taskId}`);
  },

  async addComment(taskId, comment) {
    if (IS_MOCK_MODE) {
      return { success: true, data: comment };
    }
    return apiClient.post(`/tasks/${taskId}/comments`, comment);
  },
};
