export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function nextTicketNumber(incidents: { ticketNo: string }[]): string {
  const year = new Date().getFullYear();
  const highest = incidents.reduce((max, incident) => {
    const match = incident.ticketNo.match(/(\d+)$/);
    const value = match ? Number(match[1]) : 0;
    return Math.max(max, value);
  }, 1000);
  return `WT-${year}-${String(highest + 1).padStart(6, '0')}`;
}
