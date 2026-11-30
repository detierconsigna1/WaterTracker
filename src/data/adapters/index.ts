import { APP } from '@/lib/env';
import { IndexedDbAdapter } from './indexeddb';
import { SupabaseAdapter } from './supabase';
import type { DataAdapter } from './types';

/** The one adapter every repository shares. */
export const data: DataAdapter =
  APP.dataMode === 'supabase' ? new SupabaseAdapter() : new IndexedDbAdapter();

export type { DataAdapter, QueryOptions } from './types';
