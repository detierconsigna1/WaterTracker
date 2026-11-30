import type {
  Announcement,
  AppState,
  BillStatus,
  PaymentStatus,
  User,
  WaterAccount,
  WaterBill,
  WaterBillDetail,
  WaterConsumption,
  WaterPayment,
  WaterServiceStatus,
} from './types';

const money = (value: number) => Math.round(value * 100) / 100;

export function formatPeso(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `₱${safe.toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatCubicMeters(value: number): string {
  return `${value.toLocaleString('en-PH', { maximumFractionDigits: 2 })} m³`;
}

export function billBalance(bill: WaterBill): number {
  return money(Math.max(0, bill.amountDue - bill.amountPaid));
}

export function effectiveBillStatus(bill: WaterBill, now = new Date()): BillStatus {
  if (bill.status === 'cancelled') return 'cancelled';
  if (billBalance(bill) <= 0) return 'paid';
  if (bill.status === 'overdue') return 'overdue';
  if (new Date(bill.dueDate).getTime() < now.getTime()) return 'overdue';
  if (bill.amountPaid > 0) return 'partial';
  return 'unpaid';
}

export const billStatusLabel: Record<BillStatus, string> = {
  paid: 'Paid',
  unpaid: 'Unpaid',
  partial: 'Partially paid',
  overdue: 'Overdue',
  cancelled: 'Cancelled',
};

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  completed: 'Completed',
  pending: 'Pending',
  failed: 'Failed',
  cancelled: 'Cancelled',
};

export function accountForUser(state: AppState, user: User | null): WaterAccount | undefined {
  if (!user) return undefined;
  return state.waterAccounts.find((account) => account.userId === user.id);
}

export function billDetailFor(state: AppState, billId: string): WaterBillDetail | undefined {
  return state.waterBillDetails.find((detail) => detail.billId === billId);
}

export function billsForAccount(state: AppState, accountId: string): WaterBill[] {
  return state.waterBills
    .filter((bill) => bill.accountId === accountId && bill.status !== 'cancelled')
    .sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
}

export function billsForUser(state: AppState, user: User | null): WaterBill[] {
  if (!user) return [];
  return state.waterBills
    .filter((bill) => bill.userId === user.id && bill.status !== 'cancelled')
    .sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
}

export function currentBillForUser(state: AppState, user: User | null): WaterBill | undefined {
  const bills = billsForUser(state, user);
  const open = bills.find((bill) => ['unpaid', 'partial', 'overdue'].includes(effectiveBillStatus(bill)));
  return open ?? bills[0];
}

export function outstandingBalanceForUser(state: AppState, user: User | null): number {
  return money(
    billsForUser(state, user).reduce((total, bill) => {
      const status = effectiveBillStatus(bill);
      if (status === 'paid' || status === 'cancelled') return total;
      return total + billBalance(bill);
    }, 0),
  );
}

export function paymentsForUser(state: AppState, user: User | null): WaterPayment[] {
  if (!user) return [];
  return state.waterPayments
    .filter((payment) => payment.userId === user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function paymentsForBill(state: AppState, billId: string): WaterPayment[] {
  return state.waterPayments
    .filter((payment) => payment.billId === billId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function pendingPaymentForBill(state: AppState, billId: string): WaterPayment | undefined {
  return state.waterPayments.find((payment) => payment.billId === billId && payment.status === 'pending');
}

export function receiptForPayment(state: AppState, payment: WaterPayment) {
  if (!payment.receiptId) return undefined;
  return state.paymentReceipts.find((receipt) => receipt.id === payment.receiptId);
}

export function consumptionForUser(state: AppState, user: User | null): WaterConsumption[] {
  const account = accountForUser(state, user);
  if (!account) return [];
  return state.waterConsumption
    .filter((row) => row.accountId === account.id)
    .sort((a, b) => new Date(a.periodStart).getTime() - new Date(b.periodStart).getTime());
}

export function serviceStatusForUser(state: AppState, user: User | null): WaterServiceStatus | undefined {
  if (!user?.purokId) return undefined;
  return state.waterServiceStatuses.find((row) => row.purokId === user.purokId);
}

export function announcementsForUser(state: AppState, user: User | null): Announcement[] {
  if (!user) return [];
  return state.announcements
    .filter(
      (row) =>
        row.status !== 'expired' &&
        (row.purokId === null || row.purokId === user.purokId) &&
        (!row.expiresAt || new Date(row.expiresAt).getTime() >= Date.now()),
    )
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

export interface BillingActivity {
  id: string;
  title: string;
  note: string;
  at: string;
  tone: 'water' | 'safe' | 'caution' | 'danger' | 'neutral';
  icon:
    | 'receipt-outline'
    | 'cash-outline'
    | 'checkmark-circle-outline'
    | 'megaphone-outline'
    | 'document-text-outline';
  href?: string;
}

export function billingActivityForUser(
  state: AppState,
  user: User | null,
  incidentLimit = 2,
): BillingActivity[] {
  if (!user) return [];
  const activity: BillingActivity[] = [];

  for (const bill of billsForUser(state, user).slice(0, 3)) {
    activity.push({
      id: `bill-${bill.id}`,
      title: 'Bill generated',
      note: `${bill.billingPeriod} · ${bill.billNo}`,
      at: bill.issueDate,
      tone: 'water',
      icon: 'receipt-outline',
      href: '/my-bills',
    });
  }

  for (const payment of paymentsForUser(state, user).slice(0, 4)) {
    activity.push({
      id: `payment-${payment.id}`,
      title:
        payment.status === 'completed'
          ? 'Payment confirmed'
          : payment.status === 'pending'
            ? 'Payment pending verification'
            : payment.status === 'failed'
              ? 'Payment failed'
              : 'Payment cancelled',
      note: `${payment.methodName} · ${payment.transactionRef}`,
      at: payment.paidAt ?? payment.verifiedAt ?? payment.createdAt,
      tone:
        payment.status === 'completed'
          ? 'safe'
          : payment.status === 'pending'
            ? 'caution'
            : payment.status === 'failed'
              ? 'danger'
              : 'neutral',
      icon: payment.status === 'completed' ? 'checkmark-circle-outline' : 'cash-outline',
      href: '/my-bills',
    });
  }

  for (const announcement of announcementsForUser(state, user).slice(0, 2)) {
    activity.push({
      id: `announcement-${announcement.id}`,
      title: announcement.title,
      note: 'Water service announcement',
      at: announcement.publishedAt,
      tone:
        announcement.type === 'emergency'
          ? 'danger'
          : announcement.type === 'payment_reminder'
            ? 'caution'
            : 'water',
      icon: 'megaphone-outline',
      href: '/my-bills',
    });
  }

  const incidents = state.incidents
    .filter((incident) => incident.residentId === user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, incidentLimit);
  for (const incident of incidents) {
    activity.push({
      id: `incident-${incident.id}`,
      title: 'Report submitted',
      note: `${incident.ticketNo} · ${incident.title}`,
      at: incident.createdAt,
      tone: 'neutral',
      icon: 'document-text-outline',
      href: `/incident/${incident.id}`,
    });
  }

  return activity.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

export function canPayBill(state: AppState, bill: WaterBill): { ok: boolean; reason?: string } {
  if (bill.status === 'cancelled') return { ok: false, reason: 'This bill was cancelled.' };
  if (effectiveBillStatus(bill) === 'paid') return { ok: false, reason: 'This bill is already fully paid.' };
  if (pendingPaymentForBill(state, bill.id)) {
    return {
      ok: false,
      reason: 'A payment for this bill is already waiting for verification.',
    };
  }
  return { ok: true };
}

export function nextPaymentReference(existing: WaterPayment[], now = new Date()): string {
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate(),
  ).padStart(2, '0')}`;
  let counter = existing.length + 1;
  let candidate = `TXN-${stamp}-${String(counter).padStart(5, '0')}`;
  const used = new Set(existing.map((payment) => payment.transactionRef));
  while (used.has(candidate)) {
    counter += 1;
    candidate = `TXN-${stamp}-${String(counter).padStart(5, '0')}`;
  }
  return candidate;
}
