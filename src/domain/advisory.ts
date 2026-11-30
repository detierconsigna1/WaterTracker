import type { Advisory } from '@/data/types';

/** Published and not expired at `now`. */
export function isActiveAdvisory(advisory: Advisory, now = new Date()): boolean {
  const published = new Date(advisory.publishAt).getTime() <= now.getTime();
  const notExpired = !advisory.expiresAt || new Date(advisory.expiresAt).getTime() > now.getTime();
  return published && notExpired;
}

/** Empty `purokIds` means the advisory is barangay-wide. */
export function advisoryMatchesPurok(advisory: Advisory, purokId?: string | null): boolean {
  return advisory.purokIds.length === 0 || (!!purokId && advisory.purokIds.includes(purokId));
}

export function sortAdvisories(a: Advisory, b: Advisory): number {
  return (
    Number(b.isEmergency) - Number(a.isEmergency) ||
    Number(b.severity === 'critical') - Number(a.severity === 'critical') ||
    b.publishAt.localeCompare(a.publishAt)
  );
}
