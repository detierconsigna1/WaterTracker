import { data } from '@/data/adapters';
import type { AppNotification } from '@/data/types';

export const notificationsRepo = {
  listForUser(userId: string, limit = 100): Promise<AppNotification[]> {
    return data.list<AppNotification>('notifications', {
      where: (notification) => notification.userId === userId,
      sortBy: (a, b) => b.createdAt.localeCompare(a.createdAt),
      limit,
    });
  },

  async unreadCount(userId: string): Promise<number> {
    const rows = await data.list<AppNotification>('notifications', {
      where: (notification) => notification.userId === userId && !notification.isRead,
    });
    return rows.length;
  },

  markRead(id: string): Promise<AppNotification> {
    return data.update<AppNotification>('notifications', id, {
      isRead: true,
      readAt: new Date().toISOString(),
    });
  },

  markUnread(id: string): Promise<AppNotification> {
    return data.update<AppNotification>('notifications', id, {
      isRead: false,
      readAt: null,
    });
  },

  async markAllRead(userId: string): Promise<number> {
    const rows = await data.list<AppNotification>('notifications', {
      where: (notification) => notification.userId === userId && !notification.isRead,
    });
    const now = new Date().toISOString();
    await Promise.all(
      rows.map((row) => data.update<AppNotification>('notifications', row.id, { isRead: true, readAt: now })),
    );
    return rows.length;
  },

  create(input: Omit<AppNotification, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>): Promise<AppNotification> {
    return data.insert<AppNotification>('notifications', {
      ...input,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      deletedAt: null,
    });
  },
};
