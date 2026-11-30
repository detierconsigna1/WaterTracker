import type { ChecklistItem, ComplianceBadge, PermitStatus, RefillingStation } from '@/data/types';

export const STATION_CHECKLIST_TEMPLATE: Array<{ key: string; label: string; weight: number }> = [
  { key: 'business_permit', label: 'Business permit displayed', weight: 2 },
  { key: 'sanitary_permit', label: 'Sanitary permit valid', weight: 2 },
  { key: 'water_test_cert', label: 'Latest water test certificate posted', weight: 2 },
  { key: 'filtration', label: 'Filtration and UV units working', weight: 1 },
  { key: 'storage_clean', label: 'Storage tanks clean and covered', weight: 1 },
  { key: 'staff_health', label: 'Staff health certificates complete', weight: 1 },
  { key: 'source_protection', label: 'Source protected from contamination', weight: 1 },
  { key: 'records', label: 'Sales and cleaning records updated', weight: 1 },
];

export const CHECKLIST_KEYS = STATION_CHECKLIST_TEMPLATE.map((item) => item.key);

export function blankChecklist(): ChecklistItem[] {
  return STATION_CHECKLIST_TEMPLATE.map((item) => ({
    ...item,
    passed: false,
    photoPath: null,
    note: null,
  }));
}

export function permitDaysLeft(station: Pick<RefillingStation, 'permitExpiresOn'>, now = new Date()): number | null {
  if (!station.permitExpiresOn) return null;
  const expiry = new Date(`${station.permitExpiresOn}T23:59:59`);
  if (Number.isNaN(expiry.getTime())) return null;
  return Math.ceil((expiry.getTime() - now.getTime()) / 86_400_000);
}

export function displayBadge(
  station: Pick<RefillingStation, 'badge' | 'permitStatus' | 'permitExpiresOn'>,
  now = new Date(),
): ComplianceBadge {
  const days = permitDaysLeft(station, now);
  if (station.permitStatus === 'expired' || (days != null && days < 0)) return 'non_compliant';
  return station.badge;
}

export function isInspectionDue(
  station: Pick<RefillingStation, 'lastInspectionAt'>,
  days = 30,
  now = new Date(),
): boolean {
  if (!station.lastInspectionAt) return true;
  return now.getTime() - new Date(station.lastInspectionAt).getTime() > days * 86_400_000;
}

export function stationScoreRank(badge: ComplianceBadge): number {
  if (badge === 'non_compliant') return 0;
  if (badge === 'for_improvement') return 1;
  return 2;
}

export const PERMIT_STATUSES: PermitStatus[] = ['valid', 'pending', 'expired', 'none'];
