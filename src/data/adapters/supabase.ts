import { AppError, type OutboxItem } from '@/data/types';
import type { EntityName } from '@/data/entities';
import type { DataAdapter, QueryOptions } from './types';

const NOT_WIRED =
  'Live Supabase mode is not wired yet. Set VITE_DATA_MODE=demo (default) to use the offline demo store, or follow docs/04-setup-deployment.md.';

function fail(): never {
  throw new AppError('not_configured', NOT_WIRED, 'The repository contract is ready; only the transport is missing.');
}

/**
 * Placeholder for the PostgREST transport.
 *
 * The contract is identical to IndexedDbAdapter, so switching VITE_DATA_MODE
 * will not require touching a single screen. It throws a clear, translated
 * error instead of pretending to work.
 */
export class SupabaseAdapter implements DataAdapter {
  async list<T extends { id: string }>(_entity: EntityName, _options?: QueryOptions<T>): Promise<T[]> {
    return fail();
  }

  async get<T extends { id: string }>(_entity: EntityName, _id: string): Promise<T | null> {
    return fail();
  }

  async insert<T extends { id: string }>(_entity: EntityName, _row: T): Promise<T> {
    return fail();
  }

  async update<T extends { id: string }>(_entity: EntityName, _id: string, _patch: Partial<T>): Promise<T> {
    return fail();
  }

  async softDelete(_entity: EntityName, _id: string): Promise<void> {
    fail();
  }

  async count<T extends { id: string }>(_entity: EntityName, _where?: (row: T) => boolean): Promise<number> {
    return fail();
  }

  async pendingCount(): Promise<number> {
    return 0;
  }

  async listOutbox(): Promise<OutboxItem[]> {
    return [];
  }

  async flushOutbox(): Promise<number> {
    return 0;
  }

  async resetDemo(): Promise<void> {
    /* nothing to reset remotely */
  }
}
