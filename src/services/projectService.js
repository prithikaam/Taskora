import apiClient, { IS_MOCK_MODE } from './apiClient';

export const projectService = {
  async getProjects(params = {}) {
    if (IS_MOCK_MODE) return { success: true, data: [] };
    return apiClient.get('/projects', { params });
  },

  async createProject(payload) {
    if (IS_MOCK_MODE) return { success: true, data: payload };
    return apiClient.post('/projects', payload);
  },

  async updateProject(projectId, updates) {
    if (IS_MOCK_MODE) return { success: true, data: { id: projectId, ...updates } };
    return apiClient.patch(`/projects/${projectId}`, updates);
  },

  async archiveProject(projectId, archived = true) {
    if (IS_MOCK_MODE) return { success: true, data: { id: projectId, archived } };
    return apiClient.patch(`/projects/${projectId}/archive`, { archived });
  },

  async deleteProject(projectId) {
    if (IS_MOCK_MODE) return { success: true, id: projectId };
    return apiClient.delete(`/projects/${projectId}`);
  },
};
