import apiClient, { IS_MOCK_MODE } from './apiClient';

export const dashboardService = {
  async getAdminAnalytics(workspaceId) {
    if (IS_MOCK_MODE) return { success: true, data: null };
    return apiClient.get('/analytics/admin', { params: { workspaceId } });
  },

  async getLeaderAnalytics(workspaceId, leaderId) {
    if (IS_MOCK_MODE) return { success: true, data: null };
    return apiClient.get('/analytics/leader', { params: { workspaceId, leaderId } });
  },

  async getMemberAnalytics(workspaceId, userId) {
    if (IS_MOCK_MODE) return { success: true, data: null };
    return apiClient.get('/analytics/member', { params: { workspaceId, userId } });
  },
};
