import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/ui/Toast';
import { findPurok, findUser } from '@/data/selectors';
import { useApp } from '@/data/store';
import type { IncidentStatus } from '@/data/types';
import { useTheme } from '@/theme/ThemeProvider';
import { formatDateTime, timeAgo } from '@/utils/format';
import {
  cancellationRequestLabel,
  incidentCategoryLabel,
  incidentStatusLabel,
  urgencyLabel,
} from '@/utils/labels';

export function IncidentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const router = useRouter();
  const { showToast } = useToast();
  const { state, user, updateIncident, addIncidentUpdate, respondToIncidentCancellation } = useApp();
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [resolveNote, setResolveNote] = useState('');
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignee, setAssignee] = useState<string | null>(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewApprove, setReviewApprove] = useState(true);
  const [reviewNote, setReviewNote] = useState('');

  const incident = state.incidents.find((row) => row.id === id);
  if (!incident || !user) {
    return (
      <Screen title="Report detail" back>
        <Card>
          <EmptyState icon="document-text-outline" title="Report not found" body="It may have been removed or the link is invalid." actionLabel="Go back" onAction={() => router.back()} />
        </Card>
      </Screen>
    );
  }

  const resident = findUser(state, incident.residentId);
  const assigneeUser = findUser(state, incident.assignedTo);
  const purok = findPurok(state, incident.purokId);
  const bhwStaff = state.users.filter((row) => row.role === 'bhw' && row.status === 'active');
  const canManage = user.role === 'bhw' || user.role === 'admin';
  const canResolve = canManage && ['assigned', 'in_progress', 'reopened', 'verified'].includes(incident.status);
  const canVerify = user.role === 'admin' && incident.status === 'submitted';
  const canStart = canManage && ['submitted', 'verified', 'assigned', 'reopened'].includes(incident.status);
  const canClose = user.role === 'admin' && incident.status === 'resolved';
  const canReopen = (user.role === 'admin' || incident.residentId === user.id) && ['resolved', 'closed'].includes(incident.status);
  const canResidentConfirm = incident.residentId === user.id && incident.status === 'resolved';
  const cancellationRequest = incident.cancellationRequest;
  const cancellationReviewer = cancellationRequest ? findUser(state, cancellationRequest.reviewedBy) : undefined;
  const canReviewCancellation = user.role === 'admin' && cancellationRequest?.status === 'pending';

  const apply = async (
    status: IncidentStatus,
    note: string,
    action: string,
    assignedTo?: string | null,
  ) => {
    try {
      setBusy(status);
      await updateIncident(incident.id, {
        status,
        note,
        action,
        ...(assignedTo !== undefined ? { assignedTo } : {}),
      });
      showToast(`Report moved to ${incidentStatusLabel[status]}.`, 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not update the report.', 'error');
    } finally {
      setBusy(null);
    }
  };

  const startWork = () =>
    apply(
      'in_progress',
      comment.trim() || 'Responder started work on this report.',
      'Work started',
      incident.assignedTo ?? (user.role === 'bhw' ? user.id : null),
    );

  const resolve = async () => {
    const note = resolveNote.trim() || 'Responder marked the issue as resolved.';
    setResolveOpen(false);
    setResolveNote('');
    await apply('resolved', note, 'Marked resolved');
  };

  const openReview = (approve: boolean) => {
    setReviewApprove(approve);
    setReviewNote('');
    setReviewOpen(true);
  };

  const submitReview = async () => {
    try {
      setBusy('review');
      await respondToIncidentCancellation(incident.id, reviewApprove, reviewNote);
      setReviewOpen(false);
      setReviewNote('');
      showToast(reviewApprove ? 'Cancellation approved.' : 'Cancellation request declined.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not review the cancellation request.', 'error');
    } finally {
      setBusy(null);
    }
  };

  const submitComment = async () => {
    if (comment.trim().length < 2) {
      showToast('Write a short update first.', 'error');
      return;
    }
    try {
      setBusy('comment');
      await addIncidentUpdate(incident.id, comment.trim());
      setComment('');
      showToast('Update added.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not add the update.', 'error');
    } finally {
      setBusy(null);
    }
  };

  const assign = async () => {
    if (!assignee) {
      showToast('Choose a BHW responder.', 'error');
      return;
    }
    const selected = findUser(state, assignee);
    setAssignOpen(false);
    try {
      setBusy('assign');
      await updateIncident(incident.id, {
        assignedTo: assignee,
        status: 'assigned',
        note: `Assigned to ${selected?.fullName ?? 'a responder'}.`,
        action: 'Assigned',
      });
      showToast('Report assigned.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not assign the report.', 'error');
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen title="Report detail" subtitle={incident.ticketNo} back>
      <Card style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.heroTitleWrap}>
            <AppText variant="caption" tone="water">
              {incident.ticketNo}
            </AppText>
            <AppText variant="h2" tone="ink">
              {incident.title}
            </AppText>
          </View>
          <StatusBadge label={incidentStatusLabel[incident.status]} status={incident.status} />
        </View>
        <View style={styles.badges}>
          <Badge label={incidentCategoryLabel[incident.category]} tone="water" />
          <Badge label={urgencyLabel[incident.urgency]} tone={incident.urgency === 'critical' ? 'danger' : incident.urgency === 'high' ? 'caution' : 'neutral'} />
          <Badge label={purok?.name ?? 'Purok'} tone="neutral" />
        </View>
        <AppText variant="body" tone="text">
          {incident.description}
        </AppText>
        {incident.photoUri ? <Image source={{ uri: incident.photoUri }} style={styles.photo} /> : null}
        <View style={[styles.locationBox, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
          <Ionicons name="location-outline" size={17} color={colors.water} />
          <AppText variant="small" tone="muted" style={styles.locationText}>
            {incident.location}
          </AppText>
        </View>
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <AppText variant="caption" tone="muted">
              Reported by
            </AppText>
            <AppText variant="small" tone="ink">
              {resident?.fullName ?? 'Resident'}
            </AppText>
          </View>
          <View style={styles.metaItem}>
            <AppText variant="caption" tone="muted">
              Assigned to
            </AppText>
            <AppText variant="small" tone="ink">
              {assigneeUser?.fullName ?? 'Unassigned'}
            </AppText>
          </View>
          <View style={styles.metaItem}>
            <AppText variant="caption" tone="muted">
              Updated
            </AppText>
            <AppText variant="small" tone="ink">
              {timeAgo(incident.updatedAt)}
            </AppText>
          </View>
        </View>
      </Card>

      {cancellationRequest ? (
        <Card style={styles.cancellationCard}>
          <View style={styles.cancellationHead}>
            <AppText variant="h3" tone="ink">
              Cancellation request
            </AppText>
            <Badge
              label={cancellationRequestLabel[cancellationRequest.status]}
              tone={
                cancellationRequest.status === 'pending'
                  ? 'caution'
                  : cancellationRequest.status === 'approved'
                    ? 'safe'
                    : 'danger'
              }
            />
          </View>
          <AppText variant="small" tone="muted">
            Requested by {resident?.fullName ?? 'Resident'} · {formatDateTime(cancellationRequest.requestedAt)}
          </AppText>
          <View style={[styles.cancellationReason, { backgroundColor: colors.cautionSoft }]}>
            <Ionicons name="chatbubble-ellipses-outline" size={16} color={colors.caution} />
            <AppText variant="small" tone="text" style={styles.cancellationReasonText}>
              {cancellationRequest.reason}
            </AppText>
          </View>
          {cancellationRequest.status !== 'pending' && cancellationRequest.reviewedAt ? (
            <AppText variant="small" tone="muted">
              {cancellationRequest.status === 'approved' ? 'Approved' : 'Declined'} by{' '}
              {cancellationReviewer?.fullName ?? 'an administrator'} ·{' '}
              {formatDateTime(cancellationRequest.reviewedAt)}
            </AppText>
          ) : null}
          {cancellationRequest.reviewNote ? (
            <AppText variant="small" tone="muted">
              Admin note: {cancellationRequest.reviewNote}
            </AppText>
          ) : null}
          {canReviewCancellation ? (
            <View style={styles.actionGrid}>
              <Button
                title="Approve cancellation"
                size="sm"
                variant="danger"
                icon="checkmark-circle-outline"
                onPress={() => openReview(true)}
              />
              <Button
                title="Keep report open"
                size="sm"
                variant="outline"
                icon="close-circle-outline"
                onPress={() => openReview(false)}
              />
            </View>
          ) : cancellationRequest.status === 'pending' ? (
            <AppText variant="small" tone="muted">
              Waiting for admin review.
            </AppText>
          ) : null}
        </Card>
      ) : null}

      {canManage ? (
        <Card style={styles.actionsCard}>
          <AppText variant="h3" tone="ink">
            Responder actions
          </AppText>
          <View style={styles.actionGrid}>
            {canVerify ? (
              <Button title="Verify report" size="sm" icon="checkmark-done-outline" onPress={() => apply('verified', 'Report verified by admin.', 'Verified')} loading={busy === 'verified'} />
            ) : null}
            {canStart ? (
              <Button title={incident.assignedTo === user.id ? 'Start work' : 'Assign to me & start'} size="sm" icon="play-outline" onPress={startWork} loading={busy === 'in_progress'} />
            ) : null}
            {canManage ? (
              <Button title="Assign to BHW" size="sm" variant="outline" icon="people-outline" onPress={() => { setAssignee(incident.assignedTo); setAssignOpen(true); }} />
            ) : null}
            {canResolve ? (
              <Button title="Mark resolved" size="sm" variant="success" icon="checkmark-circle-outline" onPress={() => setResolveOpen(true)} />
            ) : null}
            {canClose ? (
              <Button title="Close ticket" size="sm" variant="outline" icon="lock-closed-outline" onPress={() => apply('closed', 'Ticket closed by admin.', 'Closed')} loading={busy === 'closed'} />
            ) : null}
            {canReopen && user.role === 'admin' ? (
              <Button title="Reopen" size="sm" variant="danger" icon="refresh-outline" onPress={() => apply('reopened', 'Ticket reopened by admin.', 'Reopened')} loading={busy === 'reopened'} />
            ) : null}
          </View>
        </Card>
      ) : null}

      {canResidentConfirm ? (
        <Card style={[styles.actionsCard, { borderColor: colors.safe }]}>
          <AppText variant="h3" tone="ink">
            Is the issue fixed?
          </AppText>
          <AppText variant="small" tone="muted">
            Confirm to close the ticket, or tell the barangay it is still broken.
          </AppText>
          <View style={styles.actionGrid}>
            <Button title="Confirm fixed" size="sm" variant="success" icon="checkmark-circle-outline" onPress={() => apply('closed', 'Resident confirmed the issue is fixed.', 'Resident confirmed fixed')} loading={busy === 'closed'} />
            <Button title="Still broken" size="sm" variant="danger" icon="refresh-outline" onPress={() => apply('reopened', 'Resident reported the issue is still happening.', 'Resident reopened')} loading={busy === 'reopened'} />
          </View>
        </Card>
      ) : null}

      <Card style={styles.timelineCard}>
        <AppText variant="h3" tone="ink">
          Timeline
        </AppText>
        <View style={styles.timeline}>
          {[...incident.updates].reverse().map((update, index) => {
            const by = findUser(state, update.by);
            return (
              <View key={update.id} style={styles.timelineRow}>
                <View style={styles.timelineRail}>
                  <View style={[styles.dot, { backgroundColor: index === 0 ? colors.water : colors.line }]} />
                  {index < incident.updates.length - 1 ? <View style={[styles.line, { backgroundColor: colors.line }]} /> : null}
                </View>
                <View style={styles.timelineBody}>
                  <View style={styles.timelineHead}>
                    <AppText variant="label" tone="ink" style={styles.timelineAction}>
                      {update.action}
                    </AppText>
                    {update.status ? <StatusBadge label={incidentStatusLabel[update.status]} status={update.status} /> : null}
                  </View>
                  {update.note ? (
                    <AppText variant="small" tone="muted">
                      {update.note}
                    </AppText>
                  ) : null}
                  <AppText variant="caption" tone="muted">
                    {by?.fullName ?? 'System'} · {formatDateTime(update.at)}
                  </AppText>
                </View>
              </View>
            );
          })}
        </View>
      </Card>

      <Card style={styles.updateCard}>
        <AppText variant="h3" tone="ink">
          Add an update
        </AppText>
        <Input
          value={comment}
          onChangeText={setComment}
          placeholder="Write a short update for the timeline…"
          multiline
          maxLength={300}
        />
        <Button title="Add update" onPress={submitComment} loading={busy === 'comment'} icon="chatbubble-outline" />
      </Card>

      <Dialog
        visible={resolveOpen}
        title="Mark report resolved?"
        body="Add a short note so the resident knows what was done."
        confirmLabel="Mark resolved"
        onCancel={() => setResolveOpen(false)}
        onConfirm={resolve}
      >
        <Input value={resolveNote} onChangeText={setResolveNote} placeholder="e.g. Pipe replaced and water pressure restored." multiline />
      </Dialog>

      <Dialog
        visible={reviewOpen}
        title={reviewApprove ? 'Approve cancellation?' : 'Keep this report open?'}
        body={
          reviewApprove
            ? 'The report will be marked cancelled and the resident will be notified.'
            : 'The cancellation request will be declined and the report will stay in progress.'
        }
        confirmLabel={reviewApprove ? 'Approve' : 'Decline request'}
        destructive={reviewApprove}
        loading={busy === 'review'}
        onCancel={() => {
          if (busy === 'review') return;
          setReviewOpen(false);
        }}
        onConfirm={submitReview}
      >
        <Input
          value={reviewNote}
          onChangeText={setReviewNote}
          placeholder="Add a short note for the resident (optional)."
          multiline
        />
      </Dialog>

      <Dialog
        visible={assignOpen}
        title="Assign to a BHW"
        body="The assigned responder will see this task on their dashboard."
        confirmLabel="Assign"
        onCancel={() => setAssignOpen(false)}
        onConfirm={assign}
      >
        <View style={styles.assigneeList}>
          {bhwStaff.map((staff) => (
            <Chip
              key={staff.id}
              label={`${staff.fullName}${staff.purokId === incident.purokId ? ' · this purok' : ''}`}
              active={assignee === staff.id}
              onPress={() => setAssignee(staff.id)}
            />
          ))}
        </View>
      </Dialog>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 12 },
  cancellationCard: { gap: 10 },
  cancellationHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cancellationReason: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderRadius: 12, padding: 10 },
  cancellationReasonText: { flex: 1 },
  heroTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  heroTitleWrap: { flex: 1, gap: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  photo: { width: '100%', height: 210, borderRadius: 14 },
  locationBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 11, padding: 10 },
  locationText: { flex: 1 },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metaItem: { flexBasis: '30%', flexGrow: 1, gap: 1 },
  actionsCard: { gap: 10 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  timelineCard: { gap: 10 },
  timeline: { gap: 0 },
  timelineRow: { flexDirection: 'row', gap: 10 },
  timelineRail: { width: 18, alignItems: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 5 },
  line: { width: 2, flex: 1, marginTop: 3 },
  timelineBody: { flex: 1, gap: 2, paddingBottom: 14 },
  timelineHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7 },
  timelineAction: { flex: 1 },
  updateCard: { gap: 9 },
  assigneeList: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
});
