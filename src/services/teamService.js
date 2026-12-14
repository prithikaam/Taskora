import apiClient, { IS_MOCK_MODE } from './apiClient';

export const teamService = {
  async getTeams(params = {}) {
    if (IS_MOCK_MODE) return { success: true, data: [] };
    return apiClient.get('/teams', { params });
  },

  async createTeam(payload) {
    if (IS_MOCK_MODE) return { success: true, data: payload };
    return apiClient.post('/teams', payload);
  },

  async updateTeam(teamId, updates) {
    if (IS_MOCK_MODE) return { success: true, data: { id: teamId, ...updates } };
    return apiClient.patch(`/teams/${teamId}`, updates);
  },

  async deleteTeam(teamId) {
    if (IS_MOCK_MODE) return { success: true, id: teamId };
    return apiClient.delete(`/teams/${teamId}`);
  },
};
