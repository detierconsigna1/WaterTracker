import type {
  Announcement,
  PaymentAuditEntry,
  PaymentMethod,
  PaymentReceipt,
  Purok,
  User,
  WaterAccount,
  WaterBill,
  WaterBillDetail,
  WaterConsumption,
  WaterPayment,
  WaterServiceStatus,
  WaterSource,
} from './types';

const DAY = 86_400_000;
const RATE_PER_M3 = 22.5;
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const round2 = (value: number) => Math.round(value * 100) / 100;
const pad = (value: number, size = 2) => String(value).padStart(size, '0');

function monthStart(now: Date, offset: number): Date {
  return new Date(now.getFullYear(), now.getMonth() - offset, 1, 8);
}

function monthLabel(date: Date): string {
  return `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

export const DEMO_PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'pm-gcash',
    name: 'GCash (demo)',
    kind: 'gcash',
    channel: 'digital',
    instructions:
      'Demo e-wallet checkout. No real GCash request is created and no money is moved. Use the demo verification step to issue a sample receipt.',
    enabled: true,
    requiresVerification: true,
    fee: 0,
    isDemo: true,
  },
  {
    id: 'pm-maya',
    name: 'Maya (demo)',
    kind: 'maya',
    channel: 'digital',
    instructions:
      'Demo e-wallet checkout. No real Maya request is created and no money is moved. Use the demo verification step to issue a sample receipt.',
    enabled: true,
    requiresVerification: true,
    fee: 0,
    isDemo: true,
  },
  {
    id: 'pm-cash',
    name: 'Cash at Barangay Office',
    kind: 'cash_office',
    channel: 'cash',
    instructions:
      'Bring your bill reference to the Barangay Treasurer. The payment stays pending until the cashier verifies it. This demo lets you simulate that verification.',
    enabled: true,
    requiresVerification: true,
    fee: 0,
    isDemo: true,
  },
  {
    id: 'pm-bank',
    name: 'Bank transfer (demo)',
    kind: 'bank_transfer',
    channel: 'bank',
    instructions:
      'Demo bank transfer. No real account is debited. A treasurer must verify the deposit reference before a receipt is issued.',
    enabled: true,
    requiresVerification: true,
    fee: 0,
    isDemo: true,
  },
];

export interface BillingSeed {
  paymentMethods: PaymentMethod[];
  waterAccounts: WaterAccount[];
  waterBills: WaterBill[];
  waterBillDetails: WaterBillDetail[];
  waterPayments: WaterPayment[];
  paymentReceipts: PaymentReceipt[];
  waterConsumption: WaterConsumption[];
  waterServiceStatuses: WaterServiceStatus[];
  announcements: Announcement[];
  paymentAudits: PaymentAuditEntry[];
}

export function buildBillingSeed({
  now,
  puroks,
  residents,
  sources,
}: {
  now: Date;
  puroks: Purok[];
  residents: User[];
  sources: WaterSource[];
}): BillingSeed {
  const waterAccounts: WaterAccount[] = [];
  const waterBills: WaterBill[] = [];
  const waterBillDetails: WaterBillDetail[] = [];
  const waterPayments: WaterPayment[] = [];
  const paymentReceipts: PaymentReceipt[] = [];
  const waterConsumption: WaterConsumption[] = [];
  const paymentAudits: PaymentAuditEntry[] = [];
  const usageVariation = [0, 2, 1, -1, 2, 0];
  const dayFromNow = (offset: number) => new Date(now.getTime() + offset * DAY);
  const shortDate = (date: Date) =>
    date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
  let paymentSequence = 0;

  const sourceForPurok = (purokId: string) =>
    sources.find((source) => source.purokId === purokId && source.active)?.id ?? null;

  residents.forEach((resident, index) => {
    const purok = puroks.find((row) => row.id === resident.purokId) ?? puroks[0];
    if (!purok) return;
    const suffix = pad(index + 1, 4);
    const account: WaterAccount = {
      id: `wa-${suffix}`,
      accountNo: `WT-${purok.code}-${suffix}`,
      userId: resident.id,
      purokId: purok.id,
      holderName: resident.fullName,
      status: index === 11 ? 'inactive' : 'active',
      connectionStatus: index === 11 ? 'suspended' : 'connected',
      sourceId: sourceForPurok(purok.id),
      meterNo: `MTR-${purok.code}-${pad(4100 + index * 7, 5)}`,
      address: resident.address,
      createdAt: new Date(now.getTime() - (320 + index * 9) * DAY).toISOString(),
      isDemo: true,
    };
    waterAccounts.push(account);

    const monthlyUsage = Array.from({ length: 6 }, (_, monthIndex) => {
      const base = 22 + ((index * 2) % 5);
      return Math.max(8, base + usageVariation[monthIndex]);
    });

    let runningReading = 1000 + index * 137;
    const consumptionRows: WaterConsumption[] = [];
    for (let monthIndex = 5; monthIndex >= 0; monthIndex -= 1) {
      const start = monthStart(now, monthIndex);
      const consumption = monthlyUsage[5 - monthIndex];
      const previousReading = runningReading;
      const currentReading = runningReading + consumption;
      runningReading = currentReading;
      const nextMonth = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      const daysInMonth = Math.round((nextMonth.getTime() - start.getTime()) / DAY);
      consumptionRows.push({
        id: `wc-${suffix}-${monthKey(start)}`,
        accountId: account.id,
        userId: resident.id,
        period: monthLabel(start),
        periodStart: start.toISOString(),
        previousReading,
        currentReading,
        consumption,
        averageDaily: round2(consumption / daysInMonth),
        isDemo: true,
      });
    }
    waterConsumption.push(...consumptionRows.reverse());

    for (let offset = 3; offset >= 0; offset -= 1) {
      const start = monthStart(now, offset);
      const period = monthLabel(start);
      const consumptionRow = consumptionRows.find((row) => row.period === period);
      if (!consumptionRow) continue;

      const otherCharges = [
        { label: 'Environmental fee', amount: 25 },
        { label: 'Maintenance and repair fund', amount: 15 },
      ];
      const waterCharge = round2(consumptionRow.consumption * RATE_PER_M3);
      const totalAmount = round2(waterCharge + 15 + 25);
      const issueDate = new Date(start.getFullYear(), start.getMonth(), 1, 8).toISOString();
      let dueDate = new Date(start.getFullYear(), start.getMonth() + 1, 10, 17).toISOString();

      const partialDemo = offset === 0 && index % 5 === 2;
      const overdueDemo = offset === 0 && index % 7 === 4;
      if (overdueDemo) {
        dueDate = new Date(now.getTime() - 6 * DAY).toISOString();
      }
      const amountPaid =
        offset === 0
          ? partialDemo
            ? round2(totalAmount * 0.4)
            : 0
          : totalAmount;
      const status: WaterBill['status'] =
        offset === 0
          ? overdueDemo
            ? 'overdue'
            : partialDemo
              ? 'partial'
              : 'unpaid'
          : 'paid';

      const bill: WaterBill = {
        id: `wb-${suffix}-${monthKey(start)}`,
        billNo: `BILL-${start.getFullYear()}${pad(start.getMonth() + 1)}-${suffix}`,
        accountId: account.id,
        userId: resident.id,
        purokId: purok.id,
        billingPeriod: period,
        periodStart: start.toISOString(),
        periodEnd: new Date(start.getFullYear(), start.getMonth() + 1, 0, 23, 59).toISOString(),
        issueDate,
        dueDate,
        amountDue: totalAmount,
        amountPaid,
        status,
        createdAt: issueDate,
        isDemo: true,
      };
      waterBills.push(bill);
      waterBillDetails.push({
        id: `wbd-${suffix}-${monthKey(start)}`,
        billId: bill.id,
        previousReading: consumptionRow.previousReading,
        currentReading: consumptionRow.currentReading,
        consumption: consumptionRow.consumption,
        ratePerCubicMeter: RATE_PER_M3,
        waterCharge,
        otherCharges,
        totalAmount,
        readingDate: new Date(start.getFullYear(), start.getMonth() + 1, 0, 16).toISOString(),
        isDemo: true,
      });

      if (amountPaid > 0) {
        paymentSequence += 1;
        const method = DEMO_PAYMENT_METHODS[paymentSequence % 3];
        const paymentId = `wp-${suffix}-${monthKey(start)}`;
        const paidAt =
          offset === 0
            ? new Date(now.getTime() - 3 * DAY).toISOString()
            : new Date(
                start.getFullYear(),
                start.getMonth() + 1,
                Math.max(3, 8 - (index % 4)),
                10,
                30,
              ).toISOString();
        const receipt: PaymentReceipt = {
          id: `rcpt-${suffix}-${monthKey(start)}`,
          receiptNo: `RCPT-${start.getFullYear()}${pad(start.getMonth() + 1)}-${pad(paymentSequence, 5)}`,
          paymentId,
          billId: bill.id,
          userId: resident.id,
          accountId: account.id,
          issuedAt: paidAt,
          isDemo: true,
        };
        const payment: WaterPayment = {
          id: paymentId,
          transactionRef: `TXN-${start.getFullYear()}${pad(start.getMonth() + 1)}-${suffix}${pad(offset + 1)}`,
          billId: bill.id,
          accountId: account.id,
          userId: resident.id,
          amount: amountPaid,
          methodId: method.id,
          methodName: method.name,
          status: 'completed',
          paidAt,
          createdAt: paidAt,
          verifiedAt: paidAt,
          verifiedBy: 'u-admin',
          verificationNote: 'Demo verification — seeded sample payment. No real money moved.',
          receiptId: receipt.id,
          failureReason: null,
          isDemo: true,
        };
        waterPayments.push(payment);
        paymentReceipts.push(receipt);
        paymentAudits.push(
          {
            id: `pa-${payment.id}-created`,
            paymentId: payment.id,
            billId: bill.id,
            actorId: resident.id,
            action: 'Payment initiated',
            fromStatus: null,
            toStatus: 'pending',
            note: `${method.name} · ${period}`,
            at: payment.createdAt,
          },
          {
            id: `pa-${payment.id}-verified`,
            paymentId: payment.id,
            billId: bill.id,
            actorId: 'u-admin',
            action: 'Payment verified (demo)',
            fromStatus: 'pending',
            toStatus: 'completed',
            note: 'Seeded demo transaction. No real payment gateway was contacted.',
            at: paidAt,
          },
        );
      }

      if (offset === 0 && index === 0) {
        const method = DEMO_PAYMENT_METHODS[0];
        const failedAt = new Date(now.getTime() - 2 * DAY).toISOString();
        const failed: WaterPayment = {
          id: `wp-${suffix}-failed`,
          transactionRef: `TXN-${start.getFullYear()}${pad(start.getMonth() + 1)}-${suffix}09`,
          billId: bill.id,
          accountId: account.id,
          userId: resident.id,
          amount: bill.amountDue,
          methodId: method.id,
          methodName: method.name,
          status: 'failed',
          paidAt: null,
          createdAt: failedAt,
          verifiedAt: failedAt,
          verifiedBy: 'system',
          verificationNote: 'Demo gateway declined the transaction. No money was moved.',
          receiptId: null,
          failureReason: 'Demo gateway declined the transaction. No money was moved.',
          isDemo: true,
        };
        waterPayments.push(failed);
        paymentAudits.push(
          {
            id: `pa-${failed.id}-created`,
            paymentId: failed.id,
            billId: bill.id,
            actorId: resident.id,
            action: 'Payment initiated',
            fromStatus: null,
            toStatus: 'pending',
            note: 'Demo checkout created for verification.',
            at: failedAt,
          },
          {
            id: `pa-${failed.id}-failed`,
            paymentId: failed.id,
            billId: bill.id,
            actorId: 'system',
            action: 'Payment failed',
            fromStatus: 'pending',
            toStatus: 'failed',
            note: failed.failureReason ?? 'Payment could not be verified.',
            at: failedAt,
          },
        );
      }
    }
  });

  const serviceStatuses: WaterServiceStatus[] = puroks.map((purok) => {
    const index = puroks.findIndex((row) => row.id === purok.id);
    const base = {
      id: `wss-${purok.id}`,
      purokId: purok.id,
      updatedAt: new Date(now.getTime() - (1 + index) * 3_600_000).toISOString(),
      isDemo: true,
    };
    if (index === 2) {
      return {
        ...base,
        status: 'interruption',
        supplyAvailability: 'Low pressure — some households have no water',
        scheduledMaintenance: 'Main line repair, Bonifacio Street',
        currentInterruption: 'Emergency repair on the Bonifacio main line. Target restoration: 6:00 PM today.',
      };
    }
    if (index === 1) {
      return {
        ...base,
        status: 'maintenance',
        supplyAvailability: 'Available — normal pressure',
        scheduledMaintenance: `Tank cleaning on ${shortDate(dayFromNow(9))}, 7:00 AM–12:00 PM. Expect low pressure.`,
        currentInterruption: null,
      };
    }
    if (index === 4) {
      return {
        ...base,
        status: 'maintenance',
        supplyAvailability: 'Available — stable pressure',
        scheduledMaintenance: `Pump inspection on ${shortDate(dayFromNow(8))}, 9:00–11:00 AM.`,
        currentInterruption: null,
      };
    }
    return {
      ...base,
      status: 'normal',
      supplyAvailability: 'Available 24/7 — normal pressure',
      scheduledMaintenance:
        index === 0 ? `Line flushing on ${shortDate(dayFromNow(6))}, 8:00–11:00 AM.` : null,
      currentInterruption: null,
    };
  });

  const announcements: Announcement[] = [
    {
      id: 'ann-bill-1',
      title: 'Scheduled water interruption',
      body: `Line flushing in Purok 1 on ${shortDate(dayFromNow(6))} from 8:00 AM to 11:00 AM. Store enough water for the morning.`,
      type: 'interruption',
      status: 'active',
      purokId: 'p1',
      publishedAt: new Date(now.getTime() - 5 * 3_600_000).toISOString(),
      expiresAt: new Date(now.getTime() + 7 * DAY).toISOString(),
      isDemo: true,
    },
    {
      id: 'ann-bill-2',
      title: 'Payment reminder for your water bill',
      body: 'Please settle your water bill before the due date to avoid a late payment fee. Bring your bill reference when paying at the barangay office.',
      type: 'payment_reminder',
      status: 'active',
      purokId: null,
      publishedAt: new Date(now.getTime() - 19 * 3_600_000).toISOString(),
      expiresAt: null,
      isDemo: true,
    },
    {
      id: 'ann-bill-3',
      title: 'Emergency repair in Purok 3',
      body: 'A broken main line near Bonifacio Street is being repaired. Low pressure and temporary interruption may last until 6:00 PM.',
      type: 'emergency',
      status: 'active',
      purokId: 'p3',
      publishedAt: new Date(now.getTime() - 2 * 3_600_000).toISOString(),
      expiresAt: null,
      isDemo: true,
    },
    {
      id: 'ann-bill-4',
      title: 'Water supply restored in Purok 5',
      body: 'Service in Malinis Road is back to normal after the pump inspection. Run taps for a few minutes before drinking.',
      type: 'restoration',
      status: 'resolved',
      purokId: 'p5',
      publishedAt: new Date(now.getTime() - 28 * 3_600_000).toISOString(),
      expiresAt: null,
      isDemo: true,
    },
    {
      id: 'ann-bill-5',
      title: 'Tank cleaning at Rizal deep well',
      body: `Scheduled maintenance on ${shortDate(dayFromNow(9))}, 7:00 AM–12:00 PM. Purok 2 households may experience low pressure.`,
      type: 'maintenance',
      status: 'scheduled',
      purokId: 'p2',
      publishedAt: new Date(now.getTime() - 40 * 3_600_000).toISOString(),
      expiresAt: null,
      isDemo: true,
    },
    {
      id: 'ann-bill-6',
      title: 'Barangay office payment hours',
      body: 'The Treasurer accepts cash payments Monday to Friday, 8:00 AM–4:00 PM, and Saturday, 8:00 AM–12:00 PM.',
      type: 'general',
      status: 'active',
      purokId: null,
      publishedAt: new Date(now.getTime() - 70 * 3_600_000).toISOString(),
      expiresAt: null,
      isDemo: true,
    },
  ];

  return {
    paymentMethods: DEMO_PAYMENT_METHODS,
    waterAccounts,
    waterBills,
    waterBillDetails,
    waterPayments,
    paymentReceipts,
    waterConsumption,
    waterServiceStatuses: serviceStatuses,
    announcements,
    paymentAudits,
  };
}
