import { data } from '@/data/adapters';
import type { OutboxItem } from '@/data/types';

/** Read-only view of the offline outbox used by the sync screen. */
export const syncRepo = {
  async list(): Promise<OutboxItem[]> {
    const rows = await data.listOutbox();
    return rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  pendingCount(): Promise<number> {
    return data.pendingCount();
  },

  flush(): Promise<number> {
    return data.flushOutbox();
  },
};
