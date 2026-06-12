import { create } from 'zustand';
import type { Notification, NotificationType } from '@/types';
import { mockNotifications } from '@/mock/data';

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void;
  markAsRead: (notificationId: string, userId: string) => void;
  markAllAsRead: (userId: string) => void;
  getUnreadCount: (userId: string) => number;
  getNotificationsByUser: (userId: string) => Notification[];
  getNotificationsByType: (type: NotificationType, userId: string) => Notification[];
  deleteNotification: (id: string) => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: mockNotifications,
  unreadCount: mockNotifications.filter(n => !n.readBy || n.readBy.length === 0).length,

  addNotification: (notification) => {
    const newNotification: Notification = {
      ...notification,
      id: `notif_${Date.now()}`,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
      readBy: [],
    };
    set(state => {
      const newNotifications = [newNotification, ...state.notifications];
      return {
        notifications: newNotifications,
        unreadCount: newNotifications.filter(n => !n.readBy || n.readBy.length === 0).length,
      };
    });
  },

  markAsRead: (notificationId, userId) => {
    set(state => {
      const newNotifications = state.notifications.map(n =>
        n.id === notificationId && !n.readBy.includes(userId)
          ? { ...n, readBy: [...n.readBy, userId] }
          : n
      );
      return {
        notifications: newNotifications,
        unreadCount: newNotifications.filter(n => !n.readBy || n.readBy.length === 0).length,
      };
    });
  },

  markAllAsRead: (userId) => {
    set(state => {
      const newNotifications = state.notifications.map(n =>
        n.recipientIds.includes(userId) && !n.readBy.includes(userId)
          ? { ...n, readBy: [...n.readBy, userId] }
          : n
      );
      return {
        notifications: newNotifications,
        unreadCount: newNotifications.filter(n => !n.readBy || n.readBy.length === 0).length,
      };
    });
  },

  getUnreadCount: (userId) => {
    return get().notifications.filter(
      n => n.recipientIds.includes(userId) && !n.readBy.includes(userId)
    ).length;
  },

  getNotificationsByUser: (userId) => {
    return get().notifications.filter(n => n.recipientIds.includes(userId));
  },

  getNotificationsByType: (type, userId) => {
    return get().notifications.filter(
      n => n.type === type && n.recipientIds.includes(userId)
    );
  },

  deleteNotification: (id) => {
    set(state => {
      const newNotifications = state.notifications.filter(n => n.id !== id);
      return {
        notifications: newNotifications,
        unreadCount: newNotifications.filter(n => !n.readBy || n.readBy.length === 0).length,
      };
    });
  },
}));
