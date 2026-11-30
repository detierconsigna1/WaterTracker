import type { EntityName } from '@/data/entities';
import type { OutboxItem } from '@/data/types';

export interface QueryOptions<T> {
  /** In-memory predicate. Keeps the adapter simple and the demo dataset small. */
  where?: (row: T) => boolean;
  /** Comparator; use with `direction` for stable ordering. */
  sortBy?: (a: T, b: T) => number;
  limit?: number;
  /** Soft-deleted rows are hidden unless this is true. */
  includeDeleted?: boolean;
}

/**
 * The only data surface screens may touch (through repositories).
 *
 * IndexedDB implements it today; the Supabase adapter implements the same
 * contract with PostgREST calls, so screens never know which one is live.
 */
export interface DataAdapter {
  list<T extends { id: string }>(entity: EntityName, options?: QueryOptions<T>): Promise<T[]>;
  get<T extends { id: string }>(entity: EntityName, id: string): Promise<T | null>;
  insert<T extends { id: string }>(entity: EntityName, row: T): Promise<T>;
  update<T extends { id: string }>(entity: EntityName, id: string, patch: Partial<T>): Promise<T>;
  softDelete(entity: EntityName, id: string): Promise<void>;
  count<T extends { id: string }>(entity: EntityName, where?: (row: T) => boolean): Promise<number>;
  pendingCount(): Promise<number>;
  listOutbox(): Promise<OutboxItem[]>;
  flushOutbox(): Promise<number>;
  resetDemo(): Promise<void>;
}
