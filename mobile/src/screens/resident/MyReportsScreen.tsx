import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormModal } from '@/components/ui/FormModal';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { PhotoPicker } from '@/components/ui/PhotoPicker';
import { Screen } from '@/components/ui/Screen';
import { SearchBar } from '@/components/ui/SearchBar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/components/ui/Toast';
import { incidentsForUser } from '@/data/selectors';
import { useApp } from '@/data/store';
import type { Incident, IncidentStatus } from '@/data/types';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { formatDate } from '@/utils/format';
import { incidentCategoryLabel, incidentStatusLabel } from '@/utils/labels';

type Filter = 'all' | 'pending' | 'in_progress' | 'resolved' | 'cancelled';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All Reports' },
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'cancelled', label: 'Cancelled' },
];

const PENDING: IncidentStatus[] = ['submitted', 'verified', 'assigned'];
const IN_PROGRESS: IncidentStatus[] = ['in_progress', 'reopened'];
const RESOLVED: IncidentStatus[] = ['resolved', 'closed'];

export function MyReportsScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const { showToast } = useToast();
  const {
    state,
    user,
    online,
    updateIncidentDetails,
    cancelIncident,
    requestIncidentCancellation,
    deleteIncident,
  } = useApp();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [page, setPage] = useState(1);
  const [menuId, setMenuId] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const [editTarget, setEditTarget] = useState<Incident | null>(null);
  const [editDescription, setEditDescription] = useState('');
  const [editLandmark, setEditLandmark] = useState('');
  const [editPhoto, setEditPhoto] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);

  const [cancelTarget, setCancelTarget] = useState<Incident | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Incident | null>(null);

  const perPage = 7;

  const filtered = useMemo(() => {
    if (!user) return [];
    const query = search.trim().toLowerCase();
    return incidentsForUser(state, user).filter((incident) => {
      const matchesFilter =
        filter === 'all' ||
        (filter === 'pending' && PENDING.includes(incident.status)) ||
        (filter === 'in_progress' && IN_PROGRESS.includes(incident.status)) ||
        (filter === 'resolved' && RESOLVED.includes(incident.status)) ||
        (filter === 'cancelled' && incident.status === 'cancelled');
      const matchesSearch =
        !query ||
        incident.title.toLowerCase().includes(query) ||
        incident.ticketNo.toLowerCase().includes(query) ||
        incident.description.toLowerCase().includes(query) ||
        incident.location.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [filter, search, state, user]);

  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const current = Math.min(page, pages);
  const rows = filtered.slice((current - 1) * perPage, current * perPage);
  const cancelInProgress = cancelTarget ? IN_PROGRESS.includes(cancelTarget.status) : false;

  const openEdit = (incident: Incident) => {
    setMenuId(null);
    setEditTarget(incident);
    setEditDescription(incident.description);
    setEditLandmark(incident.location);
    setEditPhoto(incident.photoUri);
    setEditError(null);
  };

  const saveEdit = async () => {
    if (!editTarget) return;
    if (editDescription.trim().length < 12) {
      setEditError('Describe what happened in a little more detail.');
      return;
    }
    if (editLandmark.trim().length < 3) {
      setEditError('Add a nearby landmark.');
      return;
    }
    try {
      setBusy('edit');
      await updateIncidentDetails(editTarget.id, {
        description: editDescription,
        location: editLandmark,
        photoUri: editPhoto,
      });
      setEditTarget(null);
      setEditError(null);
      showToast(
        online ? 'Report updated.' : 'Changes saved offline. They will sync when you reconnect.',
        'success',
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not update the report.';
      setEditError(message);
      showToast(message, 'error');
    } finally {
      setBusy(null);
    }
  };

  const openCancel = (incident: Incident) => {
    setMenuId(null);
    setCancelTarget(incident);
    setCancelReason('');
    setCancelError(null);
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    if (cancelInProgress && cancelReason.trim().length < 5) {
      setCancelError('Tell the barangay why you want to cancel this report.');
      return;
    }
    try {
      setBusy('cancel');
      if (cancelInProgress) {
        await requestIncidentCancellation(cancelTarget.id, cancelReason);
        showToast(
          online
            ? 'Cancellation request sent for admin approval.'
            : 'Cancellation request saved offline. It will sync when you reconnect.',
          'success',
        );
      } else {
        await cancelIncident(cancelTarget.id, cancelReason);
        showToast(
          online ? 'Report cancelled.' : 'Cancellation saved offline. It will sync when you reconnect.',
          'success',
        );
      }
      setCancelTarget(null);
      setCancelReason('');
      setCancelError(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not cancel the report.';
      setCancelError(message);
      showToast(message, 'error');
    } finally {
      setBusy(null);
    }
  };

  const openDelete = (incident: Incident) => {
    setMenuId(null);
    setDeleteTarget(incident);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setBusy('delete');
      await deleteIncident(deleteTarget.id);
      setDeleteTarget(null);
      showToast(
        online ? 'Report deleted.' : 'Report deleted on this device. It will sync when you reconnect.',
        'success',
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not delete the report.', 'error');
    } finally {
      setBusy(null);
    }
  };

  return (
    <Screen
      title={t('nav.myReports')}
      subtitle="Track and manage the reports you sent."
      showNotifications
    >
      <SearchBar
        value={search}
        onChangeText={(value) => {
          setSearch(value);
          setPage(1);
        }}
        placeholder="Search ticket, title, landmark, or details"
      />

      <View style={styles.filters}>
        {FILTERS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            active={filter === option.value}
            onPress={() => {
              setFilter(option.value);
              setPage(1);
            }}
          />
        ))}
      </View>

      {rows.length ? (
        <View style={styles.list}>
          {rows.map((incident) => {
            const isPending = PENDING.includes(incident.status);
            const isInProgress = IN_PROGRESS.includes(incident.status);
            const isResolved = RESOLVED.includes(incident.status);
            const isCancelled = incident.status === 'cancelled';
            const request = incident.cancellationRequest;
            const canRequestCancel = isInProgress && request?.status !== 'pending';
            const canDelete = isPending || isResolved || isCancelled;
            const hasActions = isPending || canRequestCancel || canDelete;
            const menuOpen = menuId === incident.id;
            const requestTone =
              request?.status === 'pending' ? 'caution' : request?.status === 'approved' ? 'safe' : 'danger';
            const requestBackground =
              request?.status === 'pending'
                ? colors.cautionSoft
                : request?.status === 'approved'
                  ? colors.safeSoft
                  : colors.dangerSoft;

            return (
              <Card key={incident.id} style={styles.card}>
                <View style={styles.top}>
                  <View style={styles.titleWrap}>
                    <AppText variant="label" tone="ink" numberOfLines={2}>
                      {incident.title}
                    </AppText>
                    <AppText variant="caption" tone="muted">
                      {incident.ticketNo}
                    </AppText>
                  </View>
                  <StatusBadge
                    label={incidentStatusLabel[incident.status]}
                    status={incident.status}
                  />
                  {hasActions ? (
                    <Pressable
                      onPress={() => setMenuId(menuOpen ? null : incident.id)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Report actions"
                      accessibilityState={{ expanded: menuOpen }}
                      style={({ pressed }) => [
                        styles.menuButton,
                        { backgroundColor: colors.lineSoft, opacity: pressed ? 0.7 : 1 },
                      ]}
                    >
                      <Ionicons name="ellipsis-horizontal" size={18} color={colors.ink} />
                    </Pressable>
                  ) : null}
                </View>

                <View style={styles.metaRow}>
                  <Badge
                    label={incidentCategoryLabel[incident.category]}
                    tone="water"
                    icon="pricetag-outline"
                  />
                  <AppText variant="caption" tone="muted">
                    Submitted {formatDate(incident.createdAt)}
                  </AppText>
                </View>

                <AppText variant="small" tone="muted">
                  {incident.description}
                </AppText>

                {incident.photoUri ? (
                  <Image
                    source={{ uri: incident.photoUri }}
                    style={styles.photo}
                    resizeMode="cover"
                    accessibilityLabel="Report photo"
                  />
                ) : null}

                <View style={[styles.landmarkRow, { backgroundColor: colors.waterTint, borderColor: colors.line }]}>
                  <Ionicons name="location-outline" size={16} color={colors.water} />
                  <AppText variant="small" tone="muted" style={styles.landmarkText}>
                    {incident.location}
                  </AppText>
                </View>

                {request ? (
                  <View style={[styles.requestBox, { backgroundColor: requestBackground }]}>
                    <Ionicons
                      name={
                        request.status === 'pending'
                          ? 'time-outline'
                          : request.status === 'approved'
                            ? 'checkmark-circle-outline'
                            : 'close-circle-outline'
                      }
                      size={17}
                      color={colors[requestTone]}
                    />
                    <View style={styles.requestText}>
                      <AppText variant="label" tone={requestTone}>
                        {request.status === 'pending'
                          ? 'Cancellation requested'
                          : request.status === 'approved'
                            ? 'Cancellation approved'
                            : 'Cancellation declined'}
                      </AppText>
                      <AppText variant="small" tone="muted">
                        Reason: {request.reason}
                      </AppText>
                      {request.status !== 'pending' && request.reviewNote ? (
                        <AppText variant="caption" tone="muted">
                          Admin: {request.reviewNote}
                        </AppText>
                      ) : null}
                      {request.status === 'pending' ? (
                        <AppText variant="caption" tone="muted">
                          Waiting for admin approval
                        </AppText>
                      ) : null}
                    </View>
                  </View>
                ) : null}

                <Pressable
                  onPress={() => router.push(`/incident/${incident.id}`)}
                  accessibilityRole="button"
                  hitSlop={6}
                  style={({ pressed }) => [styles.detailsLink, { opacity: pressed ? 0.65 : 1 }]}
                >
                  <AppText variant="label" tone="water">
                    View details
                  </AppText>
                  <Ionicons name="chevron-forward" size={15} color={colors.water} />
                </Pressable>

                {menuOpen ? (
                  <View style={[styles.menu, { borderTopColor: colors.line }]}>
                    <View style={styles.menuRow}>
                      {isPending ? (
                        <View style={styles.menuItem}>
                          <Button
                            title="Edit"
                            size="sm"
                            variant="outline"
                            icon="create-outline"
                            onPress={() => openEdit(incident)}
                          />
                        </View>
                      ) : null}
                      {isPending ? (
                        <View style={styles.menuItem}>
                          <Button
                            title="Cancel"
                            size="sm"
                            variant="danger"
                            icon="close-circle-outline"
                            onPress={() => openCancel(incident)}
                          />
                        </View>
                      ) : null}
                      {canRequestCancel ? (
                        <View style={styles.menuItem}>
                          <Button
                            title="Request cancellation"
                            size="sm"
                            variant="outline"
                            icon="close-circle-outline"
                            onPress={() => openCancel(incident)}
                          />
                        </View>
                      ) : null}
                      {canDelete ? (
                        <View style={styles.menuItem}>
                          <Button
                            title="Delete"
                            size="sm"
                            variant="danger"
                            icon="trash-outline"
                            onPress={() => openDelete(incident)}
                          />
                        </View>
                      ) : null}
                    </View>
                  </View>
                ) : null}
              </Card>
            );
          })}
          <Pagination page={current} pages={pages} onChange={setPage} />
        </View>
      ) : (
        <Card>
          <EmptyState
            icon="document-text-outline"
            title="No reports match"
            body={
              search || filter !== 'all'
                ? 'Try another search or filter.'
                : 'Your reports will appear here after you submit one.'
            }
            actionLabel="Report an issue"
            onAction={() => router.push('/report')}
          />
        </Card>
      )}

      <FormModal
        visible={Boolean(editTarget)}
        title="Edit report"
        subtitle={editTarget?.title}
        submitLabel="Save changes"
        loading={busy === 'edit'}
        onSubmit={saveEdit}
        onClose={() => {
          if (busy === 'edit') return;
          setEditTarget(null);
          setEditError(null);
        }}
      >
        <AppText variant="small" tone="muted">
          You can update the description, landmark, and photo while the report is pending.
        </AppText>
        <Input
          label="Description"
          value={editDescription}
          onChangeText={(value) => {
            setEditDescription(value);
            setEditError(null);
          }}
          placeholder="What happened?"
          multiline
          required
        />
        <Input
          label="Landmark"
          value={editLandmark}
          onChangeText={(value) => {
            setEditLandmark(value);
            setEditError(null);
          }}
          placeholder="Enter a nearby landmark or recognizable place"
          icon="location-outline"
          required
        />
        <PhotoPicker value={editPhoto} onChange={setEditPhoto} label="Photo attachment" />
        {editError ? (
          <AppText variant="small" tone="danger">
            {editError}
          </AppText>
        ) : null}
      </FormModal>

      <Dialog
        visible={Boolean(cancelTarget)}
        title={cancelInProgress ? 'Request cancellation?' : 'Cancel this report?'}
        body={
          cancelInProgress
            ? 'This report is already in progress. A barangay admin must approve the cancellation request before it is closed.'
            : 'This will immediately mark the report as cancelled. You can still delete it afterwards.'
        }
        confirmLabel={cancelInProgress ? 'Send request' : 'Cancel report'}
        destructive
        loading={busy === 'cancel'}
        onCancel={() => {
          if (busy === 'cancel') return;
          setCancelTarget(null);
          setCancelError(null);
        }}
        onConfirm={confirmCancel}
      >
        <Input
          label={cancelInProgress ? 'Reason for cancellation' : 'Reason (optional)'}
          value={cancelReason}
          onChangeText={(value) => {
            setCancelReason(value);
            setCancelError(null);
          }}
          placeholder={
            cancelInProgress
              ? 'Tell the barangay why this report should be cancelled'
              : 'e.g. The issue was already fixed'
          }
          multiline
          required={cancelInProgress}
        />
        {cancelError ? (
          <AppText variant="small" tone="danger">
            {cancelError}
          </AppText>
        ) : null}
      </Dialog>

      <Dialog
        visible={Boolean(deleteTarget)}
        title="Delete this report?"
        body={
          deleteTarget
            ? `${deleteTarget.ticketNo} will be permanently removed from your reports. This cannot be undone.`
            : undefined
        }
        confirmLabel="Delete report"
        destructive
        loading={busy === 'delete'}
        onCancel={() => {
          if (busy === 'delete') return;
          setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  list: { gap: 10 },
  card: { gap: 10 },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  titleWrap: { flex: 1, gap: 2 },
  menuButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  photo: { width: '100%', height: 160, borderRadius: 12 },
  landmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  landmarkText: { flex: 1 },
  requestBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderRadius: 12, padding: 10 },
  requestText: { flex: 1, gap: 2 },
  detailsLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 3, paddingTop: 2 },
  menu: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10 },
  menuRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  menuItem: { flexGrow: 1, flexBasis: 130 },
});
