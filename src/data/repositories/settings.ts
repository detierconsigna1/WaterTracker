import { data } from '@/data/adapters';
import type { Setting, Thresholds } from '@/data/types';
import { thresholdsFromSettings } from '@/domain/thresholds';

let cache: { at: number; rows: Setting[] } | null = null;
const TTL_MS = 30_000;

async function all(force = false): Promise<Setting[]> {
  if (!force && cache && Date.now() - cache.at < TTL_MS) return cache.rows;
  const rows = await data.list<Setting>('settings', { sortBy: (a, b) => a.key.localeCompare(b.key) });
  cache = { at: Date.now(), rows };
  return rows;
}

export const settingsRepo = {
  list(force = false): Promise<Setting[]> {
    return all(force);
  },

  async map(): Promise<Map<string, unknown>> {
    const rows = await all();
    return new Map(rows.map((row) => [row.key, row.value]));
  },

  async get<T = unknown>(key: string, fallback: T): Promise<T> {
    const rows = await all();
    const row = rows.find((item) => item.key === key);
    return (row?.value as T) ?? fallback;
  },

  async number(key: string, fallback: number): Promise<number> {
    const value = await settingsRepo.get<unknown>(key, fallback);
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  },

  async thresholds(): Promise<Thresholds> {
    const rows = await all();
    const map = new Map(rows.map((row) => [row.key, Number(row.value)]));
    return thresholdsFromSettings((key) => (Number.isFinite(map.get(key)) ? map.get(key) : undefined));
  },

  async update(key: string, value: unknown, adminId?: string): Promise<Setting> {
    const rows = await all(true);
    const row = rows.find((item) => item.key === key);
    if (!row) throw new Error(`Unknown setting: ${key}`);
    const next = await data.update<Setting>('settings', row.id, {
      value,
      updatedBy: adminId ?? null,
    });
    cache = null;
    return next;
  },

  invalidate(): void {
    cache = null;
  },
};
