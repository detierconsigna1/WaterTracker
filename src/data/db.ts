import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { OutboxItem } from '@/data/types';
import type { EntityName } from './entities';
import { buildSeed, SEED_VERSION } from './seed';

const DB_NAME = 'watertrack';
const DB_VERSION = 1;

export interface RowRecord {
  entity: EntityName;
  id: string;
  data: Record<string, unknown> & { id: string };
}

interface WaterTrackDB extends DBSchema {
  rows: {
    key: [EntityName, string];
    value: RowRecord;
    indexes: { byEntity: EntityName };
  };
  meta: {
    key: string;
    value: { key: string; value: unknown };
  };
  outbox: {
    key: string;
    value: OutboxItem;
    indexes: { byStatus: string };
  };
}

let dbPromise: Promise<IDBPDatabase<WaterTrackDB>> | null = null;

export function getDb(): Promise<IDBPDatabase<WaterTrackDB>> {
  if (!dbPromise) {
    dbPromise = openDB<WaterTrackDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('rows')) {
          const rows = db.createObjectStore('rows', { keyPath: ['entity', 'id'] });
          rows.createIndex('byEntity', 'entity');
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta', { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains('outbox')) {
          const outbox = db.createObjectStore('outbox', { keyPath: 'id' });
          outbox.createIndex('byStatus', 'status');
        }
      },
      blocked() {
        console.warn('[watertrack] IndexedDB upgrade blocked by another tab');
      },
    });
  }
  return dbPromise;
}

/** True when this browser can run the offline demo store. */
export function supportsIndexedDb(): boolean {
  try {
    return typeof indexedDB !== 'undefined';
  } catch {
    return false;
  }
}

export async function getMeta<T = unknown>(key: string): Promise<T | null> {
  const db = await getDb();
  const row = await db.get('meta', key);
  return (row?.value as T) ?? null;
}

export async function setMeta(key: string, value: unknown): Promise<void> {
  const db = await getDb();
  await db.put('meta', { key, value });
}

/**
 * Loads the demo dataset the first time the app runs (or after a seed bump).
 * Safe to call from several screens at once — callers share the same promise.
 */
let seedPromise: Promise<void> | null = null;

export function ensureSeeded(force = false): Promise<void> {
  if (force) {
    seedPromise = null;
  }
  if (!seedPromise) {
    seedPromise = (async () => {
      const db = await getDb();
      const current = await db.get('meta', 'seedVersion');
      if (!force && current?.value === SEED_VERSION) return;

      const rows = buildSeed();
      const tx = db.transaction(['rows', 'meta', 'outbox'], 'readwrite');
      await tx.objectStore('rows').clear();
      await tx.objectStore('outbox').clear();

      const store = tx.objectStore('rows');
      for (const row of rows) {
        await store.put(row);
      }
      await tx.objectStore('meta').put({ key: 'seedVersion', value: SEED_VERSION });
      await tx.done;
      console.info(`[watertrack] seeded ${rows.length} demo rows (v${SEED_VERSION})`);
    })().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

/** Wipe and reseed — used by the Profile screen's "reset demo data". */
export async function resetDemoData(): Promise<void> {
  const db = await getDb();
  await db.clear('rows');
  await db.clear('outbox');
  await db.delete('meta', 'seedVersion');
  await db.delete('meta', 'credentials');
  await ensureSeeded(true);
  emitOutboxChange();
}

function emitOutboxChange(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('wt:outbox'));
}

export async function enqueueOutbox(item: OutboxItem): Promise<void> {
  const db = await getDb();
  await db.put('outbox', item);
  emitOutboxChange();
}

export async function listOutbox(): Promise<OutboxItem[]> {
  const db = await getDb();
  return db.getAll('outbox');
}

export async function updateOutbox(item: OutboxItem): Promise<void> {
  const db = await getDb();
  await db.put('outbox', item);
  emitOutboxChange();
}

export async function pendingOutboxCount(): Promise<number> {
  const db = await getDb();
  const items = await db.getAll('outbox');
  return items.filter((item) => item.status === 'pending' || item.status === 'failed').length;
}

export async function clearOutbox(): Promise<void> {
  const db = await getDb();
  await db.clear('outbox');
  emitOutboxChange();
}

export type { WaterTrackDB };
