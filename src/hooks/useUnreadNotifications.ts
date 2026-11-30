import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { notificationsRepo } from '@/data/repositories/notifications';

/**
 * Shared unread badge count. Reloads on navigation and when the notification
 * center marks something read, so the bell updates without a full page refresh.
 */
export function useUnreadNotifications(userId?: string): number {
  const location = useLocation();
  const [count, setCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!userId) {
      setCount(0);
      return;
    }
    try {
      setCount(await notificationsRepo.unreadCount(userId));
    } catch {
      setCount(0);
    }
  }, [userId]);

  useEffect(() => {
    void refresh();
  }, [refresh, location.pathname]);

  useEffect(() => {
    const onChange = () => void refresh();
    window.addEventListener('wt:notifications', onChange);
    return () => window.removeEventListener('wt:notifications', onChange);
  }, [refresh]);

  return count;
}
