import apiClient, { IS_MOCK_MODE } from './apiClient';

export const notificationService = {
  async getNotifications(userId) {
    if (IS_MOCK_MODE) return { success: true, data: [] };
    return apiClient.get('/notifications', { params: { userId } });
  },

  async markAsRead(notificationId) {
    if (IS_MOCK_MODE) return { success: true, id: notificationId };
    return apiClient.patch(`/notifications/${notificationId}/read`);
  },

  async markAllAsRead(userId) {
    if (IS_MOCK_MODE) return { success: true, userId };
    return apiClient.post('/notifications/read-all', { userId });
  },
};
