import api from './api';

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'DANGER' | 'SUCCESS';
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export const notificationService = {
  /** Get all notifications for the current user */
  getNotifications: () => api.get<Notification[]>('/notifications'),

  /** Get the count of unread notifications */
  getUnreadCount: () => api.get<{ count: number }>('/notifications/unread-count'),

  /** Mark a specific notification as read */
  markAsRead: (id: number) => api.put<void>(`/notifications/${id}/read`),

  /** Mark all notifications as read */
  markAllAsRead: () => api.put<void>('/notifications/read-all'),

  /** Delete a notification */
  deleteNotification: (id: number) => api.delete<void>(`/notifications/${id}`),
};

export default notificationService;
