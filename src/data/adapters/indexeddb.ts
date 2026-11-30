import type { OutboxItem, SyncEntity } from '@/data/types';
import type { EntityName } from '@/data/entities';
import { newId } from '@/lib/id';
import {
  ensureSeeded,
  enqueueOutbox,
  getDb,
  listOutbox as readOutbox,
  pendingOutboxCount,
  resetDemoData,
  updateOutbox,
} from '@/data/db';
import type { DataAdapter, QueryOptions } from './types';

const SYNC_ENTITY: Partial<Record<EntityName, SyncEntity>> = {
  water_ratings: 'water_rating',
  incidents: 'incident',
  incident_updates: 'incident_update',
  water_tests: 'water_test',
  sanitation_records: 'sanitation_record',
  illness_cases: 'illness_case',
  outage_confirmations: 'outage_confirmation',
  station_inspections: 'station_inspection',
};

const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

/**
 * IndexedDB adapter — the offline-first demo store.
 *
 * Reads are served locally, so the app works with no connection. Writes are
 * applied immediately and, when offline, also queued in `outbox` so the sync
 * screen can show what is waiting. In demo mode flushing just marks the queue
 * as synced; in Supabase mode the same outbox is replayed against PostgREST.
 */
export class IndexedDbAdapter implements DataAdapter {
  async list<T extends { id: string }>(entity: EntityName, options: QueryOptions<T> = {}): Promise<T[]> {
    await ensureSeeded();
    const db = await getDb();
    const records = await db.getAllFromIndex('rows', 'byEntity', entity);
    let result = records.map((record) => record.data as unknown as T);

    if (!options.includeDeleted) {
      result = result.filter((row) => !(row as unknown as { deletedAt?: string | null }).deletedAt);
    }
    if (options.where) result = result.filter(options.where);
    if (options.sortBy) result = result.sort(options.sortBy);
    if (options.limit != null) result = result.slice(0, options.limit);
    return result;
  }

  async get<T extends { id: string }>(entity: EntityName, id: string): Promise<T | null> {
    await ensureSeeded();
    const db = await getDb();
    const record = await db.get('rows', [entity, id]);
    if (!record) return null;
    const row = record.data as unknown as T;
    if ((row as unknown as { deletedAt?: string | null }).deletedAt) return null;
    return row;
  }

  async insert<T extends { id: string }>(entity: EntityName, row: T): Promise<T> {
    await ensureSeeded();
    const db = await getDb();
    const now = new Date().toISOString();
    const data = {
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      ...row,
    } as unknown as Record<string, unknown> & { id: string };

    await db.put('rows', { entity, id: row.id, data });
    await this.trackWrite(entity, 'create', data);
    return data as unknown as T;
  }

  async update<T extends { id: string }>(entity: EntityName, id: string, patch: Partial<T>): Promise<T> {
    await ensureSeeded();
    const db = await getDb();
    const existing = await db.get('rows', [entity, id]);
    if (!existing) {
      throw new Error(`Row ${entity}/${id} not found`);
    }
    const data = {
      ...existing.data,
      ...patch,
      id,
      updatedAt: new Date().toISOString(),
    } as unknown as Record<string, unknown> & { id: string };

    await db.put('rows', { entity, id, data });
    await this.trackWrite(entity, 'update', data);
    return data as unknown as T;
  }

  async softDelete(entity: EntityName, id: string): Promise<void> {
    await ensureSeeded();
    const db = await getDb();
    const existing = await db.get('rows', [entity, id]);
    if (!existing) return;
    const now = new Date().toISOString();
    const data = { ...existing.data, deletedAt: now, updatedAt: now };
    await db.put('rows', { entity, id, data });
    await this.trackWrite(entity, 'delete', data);
  }

  async count<T extends { id: string }>(entity: EntityName, where?: (row: T) => boolean): Promise<number> {
    const rows = await this.list<T>(entity, { where });
    return rows.length;
  }

  pendingCount(): Promise<number> {
    return pendingOutboxCount();
  }

  listOutbox(): Promise<OutboxItem[]> {
    return readOutbox();
  }

  /** Demo replay: mark every pending item as synced; live replay is the Supabase transport's job. */
  async flushOutbox(): Promise<number> {
    if (isOffline()) return 0;
    const items = await readOutbox();
    const pending = items.filter((item) => item.status === 'pending' || item.status === 'failed');
    const now = new Date().toISOString();
    await Promise.all(
      pending.map((item) =>
        updateOutbox({ ...item, status: 'synced', attempts: item.attempts + 1, lastError: null, updatedAt: now }),
      ),
    );
    return pending.length;
  }

  resetDemo(): Promise<void> {
    return resetDemoData();
  }

  private async trackWrite(
    entity: EntityName,
    operation: OutboxItem['operation'],
    payload: Record<string, unknown>,
  ): Promise<void> {
    if (!isOffline()) return;
    const syncEntity = SYNC_ENTITY[entity];
    if (!syncEntity) return;

    const now = new Date().toISOString();
    const item: OutboxItem = {
      id: newId(),
      entity: syncEntity,
      operation,
      payload,
      status: 'pending',
      attempts: 0,
      lastError: null,
      createdAt: now,
      updatedAt: now,
    };
    await enqueueOutbox(item);
  }
}
