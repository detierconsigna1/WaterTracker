import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { BrandMark } from '@/components/ui/BrandMark';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormModal } from '@/components/ui/FormModal';
import { InfoRow } from '@/components/ui/InfoRow';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/ui/Toast';
import {
  accountForUser,
  billBalance,
  billDetailFor,
  billStatusLabel,
  canPayBill,
  currentBillForUser,
  effectiveBillStatus,
  formatCubicMeters,
  formatPeso,
  nextPaymentReference,
  outstandingBalanceForUser,
  paymentStatusLabel,
  paymentsForUser,
  receiptForPayment,
} from '@/data/billing';
import { useApp } from '@/data/store';
import type { PaymentMethod, PaymentStatus, WaterBill, WaterPayment } from '@/data/types';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import type { ThemeColors } from '@/theme/colors';
import { formatDate, formatDateTime } from '@/utils/format';
import { printReceipt, shareReceiptPdf, type ReceiptData } from '@/utils/receipt';

type PaymentFilter = 'all' | PaymentStatus;

const FILTERS: { value: PaymentFilter; label: string }[] = [
  { value: 'all', label: 'All Payments' },
  { value: 'completed', label: 'Completed' },
  { value: 'pending', label: 'Pending' },
  { value: 'failed', label: 'Failed' },
];

const methodIcon: Record<PaymentMethod['kind'], keyof typeof Ionicons.glyphMap> = {
  gcash: 'phone-portrait-outline',
  maya: 'wallet-outline',
  cash_office: 'cash-outline',
  bank_transfer: 'business-outline',
};

const billTone = (status: string) => {
  if (status === 'paid') return 'safe' as const;
  if (status === 'overdue') return 'danger' as const;
  if (status === 'partial') return 'caution' as const;
  return 'water' as const;
};

const paymentTone = (status: PaymentStatus) => {
  if (status === 'completed') return 'safe' as const;
  if (status === 'pending') return 'caution' as const;
  if (status === 'failed') return 'danger' as const;
  return 'neutral' as const;
};

function SummaryTile({
  label,
  value,
  note,
  colors,
}: {
  label: string;
  value: string;
  note?: string;
  colors: ThemeColors;
}) {
  return (
    <View style={[styles.summaryTile, { backgroundColor: colors.paper, borderColor: colors.line }]}>
      <AppText variant="caption" tone="muted" style={styles.summaryLabel}>
        {label}
      </AppText>
      <AppText variant="label" tone="ink" numberOfLines={1}>
        {value}
      </AppText>
      {note ? (
        <AppText variant="caption" tone="faint" numberOfLines={1} style={styles.summaryNote}>
          {note}
        </AppText>
      ) : null}
    </View>
  );
}

export function MyBillsScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { showToast } = useToast();
  const {
    state,
    user,
    createBillPayment,
    verifyDemoPayment,
  } = useApp();

  const [filter, setFilter] = useState<PaymentFilter>('all');
  const [payTarget, setPayTarget] = useState<WaterBill | null>(null);
  const [payStep, setPayStep] = useState<'form' | 'review'>('form');
  const [payMethodId, setPayMethodId] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payError, setPayError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pendingPayment, setPendingPayment] = useState<WaterPayment | null>(null);
  const [receiptPayment, setReceiptPayment] = useState<WaterPayment | null>(null);
  const [verifying, setVerifying] = useState(false);

  const account = accountForUser(state, user);
  const bill = useMemo(() => currentBillForUser(state, user), [state, user]);
  const detail = bill ? billDetailFor(state, bill.id) : undefined;
  const balance = outstandingBalanceForUser(state, user);
  const payments = useMemo(() => paymentsForUser(state, user), [state, user]);
  const methods = useMemo(() => state.paymentMethods.filter((method) => method.enabled), [state.paymentMethods]);
  const billStatus = bill ? effectiveBillStatus(bill) : null;
  const payCheck: { ok: boolean; reason?: string } = !account
    ? { ok: false, reason: 'No water account is linked to your profile.' }
    : account.status !== 'active'
      ? { ok: false, reason: 'This water account is inactive. Contact the barangay office.' }
      : account.connectionStatus !== 'connected'
        ? { ok: false, reason: 'The service connection is not active. Contact the barangay office.' }
        : bill
          ? canPayBill(state, bill)
          : { ok: false, reason: 'No open bill is available to pay.' };
  const pendingForBill = bill
    ? payments.find((payment) => payment.billId === bill.id && payment.status === 'pending')
    : undefined;
  const lastCompleted = payments.find((payment) => payment.status === 'completed');
  const referencePreview = useMemo(
    () => nextPaymentReference(state.waterPayments, new Date()),
    [state.waterPayments],
  );
  const filteredPayments =
    filter === 'all' ? payments : payments.filter((payment) => payment.status === filter);

  const receiptData: ReceiptData | null = useMemo(() => {
    if (!receiptPayment || !user) return null;
    const receipt = receiptForPayment(state, receiptPayment);
    const receiptBill = state.waterBills.find((row) => row.id === receiptPayment.billId);
    const receiptAccount = state.waterAccounts.find((row) => row.id === receiptPayment.accountId);
    if (!receipt || !receiptBill || !receiptAccount) return null;
    return {
      receipt,
      payment: receiptPayment,
      bill: receiptBill,
      account: receiptAccount,
      user,
    };
  }, [receiptPayment, state, user]);

  if (!user) return null;

  if (!account || !bill) {
    return (
      <Screen title={t('nav.myBills')} subtitle="Water bills, payments, and digital receipts." back showNotifications>
        <Card>
          <EmptyState
            icon={account ? 'receipt-outline' : 'water-outline'}
            title={account ? 'No water bill yet' : 'No water account linked yet'}
            body={
              account
                ? 'Your first bill will appear here after the billing period closes. You can still report water issues from the Report tab.'
                : 'Your billing account appears after the barangay approves your service connection. You can still report water issues from the Report tab.'
            }
          />
        </Card>
        <Card style={[styles.demoBanner, { backgroundColor: colors.cautionSoft, borderColor: colors.caution }]}>
          <View style={styles.demoTitleRow}>
            <Ionicons name="flask-outline" size={18} color={colors.caution} />
            <AppText variant="label" tone="caution">
              Demo billing module
            </AppText>
          </View>
          <AppText variant="small" tone="muted">
            Sample billing records are only linked to seeded demo residents. No real payment gateway is connected.
          </AppText>
        </Card>
      </Screen>
    );
  }

  const dueBalance = billBalance(bill);
  const openPay = () => {
    setPayTarget(bill);
    setPayStep('form');
    setPayMethodId(methods[0]?.id ?? '');
    setPayAmount(dueBalance.toFixed(2));
    setPayError(null);
  };

  const handlePaySubmit = async () => {
    if (!payTarget) return;
    if (payStep === 'form') {
      const value = Number(payAmount);
      if (!Number.isFinite(value) || value <= 0) {
        setPayError('Enter an amount greater than zero.');
        return;
      }
      if (value > billBalance(payTarget) + 0.005) {
        setPayError(`Enter an amount up to ${formatPeso(billBalance(payTarget))}.`);
        return;
      }
      if (!payMethodId) {
        setPayError('Choose a payment method.');
        return;
      }
      setPayError(null);
      setPayStep('review');
      return;
    }
    try {
      setSubmitting(true);
      const payment = await createBillPayment(payTarget.id, payMethodId, Number(payAmount));
      setPayTarget(null);
      setPayStep('form');
      setPendingPayment(payment);
      showToast('Payment submitted. It stays pending until verification.', 'info');
    } catch (error) {
      setPayError(error instanceof Error ? error.message : 'Could not start the payment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (payment: WaterPayment) => {
    try {
      setVerifying(true);
      const updated = await verifyDemoPayment(payment.id);
      setPendingPayment(null);
      setReceiptPayment(updated);
      showToast('Demo payment verified. Sample receipt issued.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not verify the payment.', 'error');
    } finally {
      setVerifying(false);
    }
  };

  const selectedMethod = methods.find((method) => method.id === payMethodId);

  return (
    <Screen
      title={t('nav.myBills')}
      subtitle="Review your bill, pay, and keep your receipts."
      back
      showNotifications
    >
      <Card style={[styles.demoBanner, { backgroundColor: colors.cautionSoft, borderColor: colors.caution }]}>
        <View style={styles.demoTitleRow}>
          <Ionicons name="flask-outline" size={18} color={colors.caution} />
          <AppText variant="label" tone="caution">
            Demo billing and payment data
          </AppText>
        </View>
        <AppText variant="small" tone="muted">
          Bills, consumption, and receipts are seeded sample records. No live payment gateway is connected and no money
          moves. Verification is simulated inside this demo.
        </AppText>
      </Card>

      <Card style={[styles.hero, { backgroundColor: colors.waterSoft, borderColor: colors.water }]}>
        <View style={styles.heroTop}>
          <AppText variant="caption" tone="water">
            Current outstanding balance
          </AppText>
          <Badge label="Demo data" tone="neutral" icon="flask-outline" />
        </View>
        <AppText variant="h1" tone="waterDark" style={styles.heroAmount}>
          {formatPeso(balance)}
        </AppText>
        <View style={styles.heroMeta}>
          {billStatus ? (
            <StatusBadge label={billStatusLabel[billStatus]} status={billStatus} tone={billTone(billStatus)} />
          ) : null}
          <AppText variant="small" tone="muted">
            {billStatus === 'overdue' ? 'Past due' : 'Due'} {formatDate(bill.dueDate)}
          </AppText>
        </View>
        <Button
          title="PAY NOW"
          icon="card-outline"
          onPress={openPay}
          disabled={!payCheck.ok}
        />
        {!payCheck.ok && payCheck.reason ? (
          <AppText variant="caption" tone="muted" style={styles.heroNote}>
            {payCheck.reason}
          </AppText>
        ) : (
          <AppText variant="caption" tone="muted" style={styles.heroNote}>
            Demo checkout · no real charge
          </AppText>
        )}
      </Card>

      <View style={styles.summaryGrid}>
        <SummaryTile
          label="Latest water bill"
          value={formatPeso(bill.amountDue)}
          note={bill.billingPeriod}
          colors={colors}
        />
        <SummaryTile
          label="Billing period"
          value={bill.billingPeriod}
          note={`${formatDate(bill.periodStart)} – ${formatDate(bill.periodEnd)}`}
          colors={colors}
        />
        <SummaryTile
          label="Payment due date"
          value={formatDate(bill.dueDate)}
          note={billStatus === 'overdue' ? 'Overdue' : 'Pay on or before'}
          colors={colors}
        />
        <SummaryTile
          label="Previous payment"
          value={lastCompleted ? formatPeso(lastCompleted.amount) : '—'}
          note={lastCompleted ? formatDate(lastCompleted.paidAt ?? lastCompleted.createdAt) : 'No payment yet'}
          colors={colors}
        />
      </View>

      <SectionHeader title="Current water bill" subtitle="Charges and meter details for this billing period." />
      <Card style={styles.billCard}>
        <View style={styles.cardTop}>
          <View style={styles.cardTitleWrap}>
            <View style={styles.titleRow}>
              <View style={[styles.iconBubble, { backgroundColor: colors.waterSoft }]}>
                <Ionicons name="receipt-outline" size={18} color={colors.water} />
              </View>
              <View style={styles.titleText}>
                <AppText variant="h3" tone="ink">
                  {bill.billNo}
                </AppText>
                <AppText variant="caption" tone="muted">
                  {bill.billingPeriod} · Demo bill
                </AppText>
              </View>
            </View>
          </View>
          {billStatus ? (
            <StatusBadge label={billStatusLabel[billStatus]} status={billStatus} tone={billTone(billStatus)} />
          ) : null}
        </View>

        <InfoRow label="Billing reference" value={bill.billNo} icon="barcode-outline" />
        <InfoRow label="Account number" value={account.accountNo} icon="water-outline" />
        <InfoRow label="Customer name" value={user.fullName} icon="person-outline" />
        <InfoRow
          label="Purok / Barangay"
          value={`${state.puroks.find((purok) => purok.id === bill.purokId)?.name ?? 'Purok'} · San Isidro`}
          icon="location-outline"
        />
        <InfoRow label="Meter number" value={account.meterNo} icon="speedometer-outline" />
        {detail ? (
          <>
            <InfoRow label="Previous reading" value={formatCubicMeters(detail.previousReading)} />
            <InfoRow label="Current reading" value={formatCubicMeters(detail.currentReading)} />
            <InfoRow label="Total consumption" value={formatCubicMeters(detail.consumption)} />
            <InfoRow label="Water rate" value={`${formatPeso(detail.ratePerCubicMeter)} / m³`} />
            <InfoRow label="Water charge" value={formatPeso(detail.waterCharge)} />
          </>
        ) : null}

        {detail?.otherCharges.length ? (
          <View style={[styles.chargesBox, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
            <AppText variant="caption" tone="muted">
              Other applicable charges
            </AppText>
            {detail.otherCharges.map((charge) => (
              <View key={charge.label} style={styles.chargeRow}>
                <AppText variant="small" tone="text" style={styles.chargeLabel}>
                  {charge.label}
                </AppText>
                <AppText variant="small" tone="ink">
                  {formatPeso(charge.amount)}
                </AppText>
              </View>
            ))}
          </View>
        ) : null}

        <View style={[styles.totalBox, { borderTopColor: colors.line }]}>
          <View style={styles.totalText}>
            <AppText variant="caption" tone="muted">
              Remaining balance
            </AppText>
            <AppText variant="h2" tone="waterDark">
              {formatPeso(dueBalance)}
            </AppText>
            {bill.amountPaid > 0 ? (
              <AppText variant="caption" tone="safe">
                {formatPeso(bill.amountPaid)} already paid
              </AppText>
            ) : null}
          </View>
          <View style={styles.totalAction}>
            <Button title="PAY NOW" size="sm" icon="card-outline" onPress={openPay} disabled={!payCheck.ok} />
          </View>
        </View>

        {pendingForBill ? (
          <View style={[styles.pendingBox, { backgroundColor: colors.cautionSoft, borderColor: colors.caution }]}>
            <View style={styles.pendingText}>
              <AppText variant="label" tone="caution">
                Payment pending verification
              </AppText>
              <AppText variant="small" tone="muted">
                {pendingForBill.transactionRef} · {formatPeso(pendingForBill.amount)} · {pendingForBill.methodName}
              </AppText>
            </View>
            <Button
              title="Verify (demo)"
              size="sm"
              variant="outline"
              onPress={() => setPendingPayment(pendingForBill)}
            />
          </View>
        ) : null}
      </Card>

      <SectionHeader
        title="Payment history"
        subtitle={`${payments.length} transaction${payments.length === 1 ? '' : 's'} on this account`}
      />
      <View style={styles.filters}>
        {FILTERS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            active={filter === option.value}
            onPress={() => setFilter(option.value)}
          />
        ))}
      </View>

      {filteredPayments.length ? (
        <View style={styles.paymentList}>
          {filteredPayments.map((payment) => {
            const receipt = receiptForPayment(state, payment);
            const paymentBill = state.waterBills.find((row) => row.id === payment.billId);
            return (
              <Card key={payment.id} style={styles.paymentCard}>
                <View style={styles.cardTop}>
                  <View style={styles.titleText}>
                    <AppText variant="label" tone="ink">
                      {payment.transactionRef}
                    </AppText>
                    <AppText variant="caption" tone="muted">
                      {paymentBill?.billNo ?? payment.billId}
                    </AppText>
                  </View>
                  <StatusBadge
                    label={paymentStatusLabel[payment.status]}
                    status={payment.status}
                    tone={paymentTone(payment.status)}
                  />
                </View>
                <View style={styles.paymentMeta}>
                  <View style={styles.paymentMetaItem}>
                    <AppText variant="caption" tone="muted">
                      {payment.status === 'completed' ? 'Payment date' : 'Submitted'}
                    </AppText>
                    <AppText variant="small" tone="ink">
                      {formatDateTime(payment.paidAt ?? payment.createdAt)}
                    </AppText>
                  </View>
                  <View style={styles.paymentMetaItem}>
                    <AppText variant="caption" tone="muted">
                      {payment.status === 'completed' ? 'Amount paid' : 'Amount'}
                    </AppText>
                    <AppText variant="label" tone="ink">
                      {formatPeso(payment.amount)}
                    </AppText>
                  </View>
                </View>
                <View style={styles.paymentMeta}>
                  <View style={styles.paymentMetaItem}>
                    <AppText variant="caption" tone="muted">
                      Method
                    </AppText>
                    <AppText variant="small" tone="ink">
                      {payment.methodName}
                    </AppText>
                  </View>
                  <View style={styles.paymentMetaItem}>
                    <AppText variant="caption" tone="muted">
                      Receipt number
                    </AppText>
                    <AppText variant="small" tone="ink">
                      {receipt?.receiptNo ?? '—'}
                    </AppText>
                  </View>
                </View>
                {payment.status === 'failed' && payment.failureReason ? (
                  <AppText variant="small" tone="danger">
                    {payment.failureReason}
                  </AppText>
                ) : null}
                <View style={styles.paymentActions}>
                  {payment.status === 'pending' ? (
                    <Button
                      title="Simulate verification (demo)"
                      size="sm"
                      variant="outline"
                      icon="shield-checkmark-outline"
                      onPress={() => setPendingPayment(payment)}
                    />
                  ) : null}
                  {payment.status === 'completed' && receipt ? (
                    <Button
                      title="View receipt"
                      size="sm"
                      variant="secondary"
                      icon="document-text-outline"
                      onPress={() => setReceiptPayment(payment)}
                    />
                  ) : null}
                </View>
              </Card>
            );
          })}
        </View>
      ) : (
        <Card>
          <EmptyState
            icon="card-outline"
            title="No payments match"
            body={
              payments.length
                ? 'Try a different payment status filter.'
                : 'Your completed, pending, and failed payments will appear here.'
            }
          />
        </Card>
      )}

      <FormModal
        visible={Boolean(payTarget)}
        title={payStep === 'form' ? 'Make a payment' : 'Confirm payment'}
        subtitle={payTarget ? `${payTarget.billNo} · ${payTarget.billingPeriod}` : undefined}
        submitLabel={payStep === 'form' ? 'Review payment' : 'Submit payment'}
        cancelLabel="Cancel"
        loading={submitting}
        onSubmit={handlePaySubmit}
        onClose={() => {
          if (submitting) return;
          setPayTarget(null);
          setPayError(null);
        }}
      >
        {payStep === 'form' ? (
          <>
            <View style={[styles.payNotice, { backgroundColor: colors.cautionSoft, borderColor: colors.caution }]}>
              <Ionicons name="flask-outline" size={17} color={colors.caution} />
              <AppText variant="small" tone="muted" style={styles.flex}>
                Demo checkout. No payment gateway is contacted, and no PIN, password, or card number is collected.
              </AppText>
            </View>
            <View style={[styles.payRef, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
              <AppText variant="caption" tone="muted">
                Bill reference
              </AppText>
              <AppText variant="mono" tone="ink">
                {payTarget?.billNo}
              </AppText>
              <AppText variant="caption" tone="muted" style={styles.payRefTop}>
                Transaction reference preview
              </AppText>
              <AppText variant="mono" tone="waterDark">
                {referencePreview}
              </AppText>
            </View>
            <Input
              label="Amount to pay"
              value={payAmount}
              onChangeText={(value) => {
                setPayAmount(value.replace(/[^0-9.]/g, ''));
                setPayError(null);
              }}
              keyboardType="decimal-pad"
              icon="cash-outline"
              hint={`Remaining balance: ${formatPeso(payTarget ? billBalance(payTarget) : 0)}`}
              required
            />
            <View style={styles.quickAmountRow}>
              <View style={styles.quickAmount}>
                <Button
                  title="Full balance"
                  size="sm"
                  variant="outline"
                  onPress={() => {
                    setPayAmount((payTarget ? billBalance(payTarget) : 0).toFixed(2));
                    setPayError(null);
                  }}
                />
              </View>
              <View style={styles.quickAmount}>
                <Button
                  title="Half"
                  size="sm"
                  variant="outline"
                  onPress={() => {
                    setPayAmount(((payTarget ? billBalance(payTarget) : 0) / 2).toFixed(2));
                    setPayError(null);
                  }}
                />
              </View>
            </View>
            <AppText variant="label" tone="ink">
              Payment method
            </AppText>
            <View style={styles.methodList}>
              {methods.map((method) => {
                const active = method.id === payMethodId;
                return (
                  <Pressable
                    key={method.id}
                    onPress={() => {
                      setPayMethodId(method.id);
                      setPayError(null);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    style={({ pressed }) => [
                      styles.methodRow,
                      {
                        backgroundColor: active ? colors.waterSoft : colors.paper,
                        borderColor: active ? colors.water : colors.line,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <View style={[styles.methodIcon, { backgroundColor: active ? colors.water : colors.lineSoft }]}>
                      <Ionicons
                        name={methodIcon[method.kind]}
                        size={18}
                        color={active ? colors.white : colors.muted}
                      />
                    </View>
                    <View style={styles.methodText}>
                      <AppText variant="label" tone="ink">
                        {method.name}
                      </AppText>
                      <AppText variant="caption" tone="muted">
                        {method.instructions}
                      </AppText>
                    </View>
                    <Ionicons
                      name={active ? 'radio-button-on' : 'radio-button-off'}
                      size={19}
                      color={active ? colors.water : colors.faint}
                    />
                  </Pressable>
                );
              })}
            </View>
            {payError ? (
              <AppText variant="small" tone="danger">
                {payError}
              </AppText>
            ) : null}
          </>
        ) : (
          <>
            <View style={[styles.reviewBox, { borderColor: colors.line }]}>
              <InfoRow label="Bill reference" value={payTarget?.billNo ?? '—'} />
              <InfoRow label="Amount to pay" value={formatPeso(Number(payAmount) || 0)} />
              <InfoRow label="Payment method" value={selectedMethod?.name ?? '—'} />
              <InfoRow label="Transaction reference preview" value={referencePreview} last />
            </View>
            <View style={[styles.payNotice, { backgroundColor: colors.cautionSoft, borderColor: colors.caution }]}>
              <Ionicons name="information-circle-outline" size={17} color={colors.caution} />
              <AppText variant="small" tone="muted" style={styles.flex}>
                Submitting creates a pending payment. A fully verified receipt is only issued after the demo
                verification step. Do not enter real wallet credentials.
              </AppText>
            </View>
            <Button title="Edit details" variant="outline" size="sm" icon="create-outline" onPress={() => setPayStep('form')} />
            {payError ? (
              <AppText variant="small" tone="danger">
                {payError}
              </AppText>
            ) : null}
          </>
        )}
      </FormModal>

      <Dialog
        visible={Boolean(pendingPayment)}
        title="Payment pending verification"
        body={
          pendingPayment
            ? `${pendingPayment.transactionRef} for ${formatPeso(pendingPayment.amount)} is waiting for verification.`
            : undefined
        }
        confirmLabel="Simulate verification (demo)"
        cancelLabel="Not now"
        loading={verifying}
        onCancel={() => {
          if (verifying) return;
          setPendingPayment(null);
        }}
        onConfirm={() => {
          if (pendingPayment) handleVerify(pendingPayment);
        }}
      >
        <View style={[styles.payNotice, { backgroundColor: colors.cautionSoft, borderColor: colors.caution }]}>
          <Ionicons name="shield-checkmark-outline" size={18} color={colors.caution} />
          <AppText variant="small" tone="muted" style={styles.flex}>
            This demo verifies the payment locally to show the receipt flow. A production build must verify the
            transaction with the payment provider before marking a bill as paid.
          </AppText>
        </View>
        {pendingPayment ? (
          <AppText variant="caption" tone="muted">
            Method: {pendingPayment.methodName}
          </AppText>
        ) : null}
      </Dialog>

      <FormModal
        visible={Boolean(receiptData)}
        title="Digital payment receipt"
        subtitle={receiptData?.receipt.receiptNo}
        submitLabel="Share / save PDF"
        cancelLabel="Close"
        onSubmit={() => {
          if (receiptData) shareReceiptPdf(receiptData);
        }}
        onClose={() => setReceiptPayment(null)}
      >
        {receiptData ? (
          <>
            <View style={[styles.receiptDemo, { backgroundColor: colors.cautionSoft, borderColor: colors.caution }]}>
              <AppText variant="caption" tone="caution">
                Demo receipt — not a valid proof of payment
              </AppText>
            </View>
            <View style={[styles.receipt, { backgroundColor: colors.paper, borderColor: colors.line }]}>
              <View style={[styles.receiptHead, { backgroundColor: '#01579B' }]}>
                <BrandMark size={34} />
                <View style={styles.receiptHeadText}>
                  <AppText variant="h3" tone="white">
                    WaterTrack
                  </AppText>
                  <AppText variant="caption" tone="white" style={styles.receiptSub}>
                    Barangay San Isidro · Payment receipt
                  </AppText>
                </View>
              </View>
              <View style={styles.receiptBody}>
                <AppText variant="caption" tone="muted">
                  Amount paid
                </AppText>
                <AppText variant="h1" tone="waterDark" style={styles.receiptAmount}>
                  {formatPeso(receiptData.payment.amount)}
                </AppText>
                <Badge label="Verified (demo)" tone="safe" icon="checkmark-circle-outline" />
                <View style={styles.receiptRows}>
                  <InfoRow label="Receipt number" value={receiptData.receipt.receiptNo} />
                  <InfoRow label="Transaction ref" value={receiptData.payment.transactionRef} />
                  <InfoRow label="Customer name" value={receiptData.user.fullName} />
                  <InfoRow label="Account number" value={receiptData.account.accountNo} />
                  <InfoRow label="Bill reference" value={receiptData.bill.billNo} />
                  <InfoRow label="Payment method" value={receiptData.payment.methodName} />
                  <InfoRow
                    label="Payment date"
                    value={formatDateTime(
                      receiptData.payment.paidAt ?? receiptData.payment.verifiedAt ?? receiptData.payment.createdAt,
                    )}
                  />
                  <InfoRow label="Payment status" value="Completed (demo)" last />
                </View>
              </View>
            </View>
            <Button
              title="Print receipt"
              variant="outline"
              icon="print-outline"
              onPress={() => printReceipt(receiptData)}
            />
            <AppText variant="caption" tone="muted">
              A production release must issue official receipts from the barangay treasury system. This sample file is
              clearly marked as a demo.
            </AppText>
          </>
        ) : null}
      </FormModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  demoBanner: { borderWidth: 1, gap: 6 },
  demoTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  hero: { borderWidth: 1, gap: 10 },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  heroAmount: { fontSize: 36, lineHeight: 42 },
  heroMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  heroNote: { textAlign: 'center', letterSpacing: 0.3 },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  summaryTile: { flexBasis: '47%', flexGrow: 1, borderWidth: 1, borderRadius: 13, padding: 11, gap: 2 },
  summaryLabel: { fontSize: 9, lineHeight: 13 },
  summaryNote: { fontSize: 9, lineHeight: 12, letterSpacing: 0.2, textTransform: 'none' },
  billCard: { gap: 2 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 4 },
  cardTitleWrap: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  titleText: { flex: 1, gap: 1 },
  iconBubble: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  chargesBox: { borderWidth: 1, borderRadius: 12, padding: 11, gap: 5, marginTop: 4, marginBottom: 4 },
  chargeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  chargeLabel: { flex: 1 },
  totalBox: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
    borderTopWidth: 1,
    paddingTop: 12,
    marginTop: 6,
  },
  totalText: { gap: 1 },
  totalAction: { width: 130 },
  pendingBox: { borderWidth: 1, borderRadius: 12, padding: 11, gap: 9, marginTop: 8 },
  pendingText: { gap: 2 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  paymentList: { gap: 9 },
  paymentCard: { gap: 9 },
  paymentMeta: { flexDirection: 'row', gap: 10 },
  paymentMetaItem: { flex: 1, gap: 1 },
  paymentActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  payNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderWidth: 1, borderRadius: 12, padding: 10 },
  payRef: { borderWidth: 1, borderRadius: 12, padding: 11, gap: 2 },
  payRefTop: { marginTop: 6 },
  quickAmountRow: { flexDirection: 'row', gap: 8 },
  quickAmount: { flex: 1 },
  methodList: { gap: 8 },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 13,
    padding: 10,
  },
  methodIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  methodText: { flex: 1, gap: 2 },
  reviewBox: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 11 },
  receiptDemo: { borderWidth: 1, borderRadius: 10, padding: 9, alignItems: 'center' },
  receipt: { borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  receiptHead: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16 },
  receiptHeadText: { flex: 1, gap: 2 },
  receiptSub: { fontSize: 9, lineHeight: 13, letterSpacing: 0.2, textTransform: 'none' },
  receiptBody: { padding: 16, gap: 6 },
  receiptAmount: { fontSize: 32, lineHeight: 38 },
  receiptRows: { marginTop: 8 },
});
