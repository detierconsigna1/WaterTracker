import type { SourceStatus, WaterSource, WaterTest } from '@/data/types';

/** A source is considered due when it has never been tested or the last test is old. */
export const SOURCE_TEST_DUE_DAYS = 30;

const DAY = 86_400_000;

/** "Purok 1 – Mabini" becomes "Mabini" for compact source labels. */
export function purokShortName(name: string): string {
  return name.replace(/^Purok\s+\d+\s*[–-]\s*/i, '');
}

/** Payload printed inside a source QR. The scanner also accepts a bare token or code. */
export function sourceQrPayload(qrToken: string): string {
  return `WT1:${qrToken}`;
}

/**
 * Accepts the canonical WT1 payload, a pasted profile URL, or a bare source
 * code/token. Returns the value the repository should look up.
 */
export function parseSourceQrPayload(raw: string): string {
  const text = raw.trim();
  if (!text) return '';
  if (text.toUpperCase().startsWith('WT1:')) return text.slice(4).trim();

  try {
    const url = new URL(text);
    const fromQuery = url.searchParams.get('token') ?? url.searchParams.get('qr');
    if (fromQuery) return fromQuery.trim();
    const parts = url.pathname.split('/').filter(Boolean);
    const marker = parts.findIndex((part) => part === 'source' || part === 'sources' || part === 'water');
    if (marker >= 0 && parts[marker + 1]) return parts[marker + 1];
  } catch {
    // Not a URL — fall through to the bare token/code path.
  }

  return text;
}

export function isSourceTestDue(source: WaterSource, now = Date.now()): boolean {
  if (!source.lastTestDate) return true;
  const tested = new Date(source.lastTestDate).getTime();
  if (Number.isNaN(tested)) return true;
  return now - tested > SOURCE_TEST_DUE_DAYS * DAY;
}

/** Newest test for a source, or null when the source has no history. */
export function latestTestFor(tests: WaterTest[], sourceId: string): WaterTest | null {
  return (
    tests
      .filter((test) => test.sourceId === sourceId)
      .sort((a, b) => b.testedAt.localeCompare(a.testedAt))[0] ?? null
  );
}

/** The note cached on water_sources, mirroring the SQL trigger. */
export function sourceStatusNote(status: SourceStatus, failed: string[]): string {
  const criteria = failed.join(', ');
  if (status === 'safe') return 'Latest test passed all criteria.';
  if (status === 'caution') return criteria ? `Follow-up needed: ${criteria}.` : 'Follow-up test needed.';
  if (status === 'unsafe') return criteria ? `Unsafe for drinking: ${criteria}.` : 'Unsafe for drinking.';
  return 'No usable measurement yet.';
}

export function sourceStatusRank(status: SourceStatus, staff: boolean): number {
  if (staff) {
    return status === 'unsafe' ? 0 : status === 'caution' ? 1 : status === 'unknown' ? 2 : 3;
  }
  return status === 'safe' ? 0 : status === 'caution' ? 1 : status === 'unknown' ? 2 : 3;
}
