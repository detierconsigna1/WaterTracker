import { data } from '@/data/adapters';
import type { Household, Purok } from '@/data/types';

export const puroksRepo = {
  list(): Promise<Purok[]> {
    return data.list<Purok>('puroks', { sortBy: (a, b) => a.sortOrder - b.sortOrder });
  },

  get(id: string): Promise<Purok | null> {
    return data.get<Purok>('puroks', id);
  },

  async byCode(code: string): Promise<Purok | null> {
    const rows = await data.list<Purok>('puroks', { where: (purok) => purok.code === code });
    return rows[0] ?? null;
  },

  households(purokId: string): Promise<Household[]> {
    return data.list<Household>('households', {
      where: (household) => household.purokId === purokId,
      sortBy: (a, b) => a.code.localeCompare(b.code),
    });
  },
};

export const householdsRepo = {
  get(id: string): Promise<Household | null> {
    return data.get<Household>('households', id);
  },

  list(): Promise<Household[]> {
    return data.list<Household>('households', { sortBy: (a, b) => a.code.localeCompare(b.code) });
  },

  byPurok(purokId: string): Promise<Household[]> {
    return puroksRepo.households(purokId);
  },
};
