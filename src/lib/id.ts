export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/** HH-P3-04 style household code. */
export function householdCode(purokCode: string, sequence: number): string {
  return `HH-${purokCode}-${String(sequence).padStart(2, '0')}`;
}

/** WT-2026-001042 style ticket number (server generates the real one). */
export function ticketNumber(sequence: number, year = new Date().getFullYear()): string {
  return `WT-${year}-${String(sequence).padStart(6, '0')}`;
}

export function inviteCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}
