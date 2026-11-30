import { data } from '@/data/adapters';
import type { Advisory } from '@/data/types';
import { advisoryMatchesPurok, isActiveAdvisory, sortAdvisories } from '@/domain/advisory';

export interface AdvisoryGroups {
  active: Advisory[];
  past: Advisory[];
}

export const advisoriesRepo = {
  /** Barangay-wide advisories plus the ones addressed to this purok. */
  async listForPurok(purokId?: string | null): Promise<AdvisoryGroups> {
    const rows = await data.list<Advisory>('advisories');
    const scoped = rows.filter((advisory) => advisoryMatchesPurok(advisory, purokId));
    return {
      active: scoped.filter((advisory) => isActiveAdvisory(advisory)).sort(sortAdvisories),
      past: scoped
        .filter((advisory) => !isActiveAdvisory(advisory))
        .sort((a, b) => b.publishAt.localeCompare(a.publishAt)),
    };
  },
};
