import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormModal } from '@/components/ui/FormModal';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { SearchBar } from '@/components/ui/SearchBar';
import { useToast } from '@/components/ui/Toast';
import { findPurok } from '@/data/selectors';
import { useApp } from '@/data/store';
import { useI18n } from '@/i18n';
import { formatDate } from '@/utils/format';
import { roleLabel, userStatusLabel } from '@/utils/labels';

type Filter = 'pending' | 'resident' | 'bhw' | 'admin' | 'all';

export function AdminUsersScreen() {
  const { t } = useI18n();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const router = useRouter();
  const { state, user, approveUser, setUserStatus, addStaff } = useApp();
  const { showToast } = useToast();
  const [filter, setFilter] = useState<Filter>('pending');
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('WaterTrack123!');
  const [role, setRole] = useState<'bhw' | 'admin'>('bhw');
  const [purokId, setPurokId] = useState<string | null>(state.puroks[0]?.id ?? null);

  const pendingCount = state.users.filter((row) => row.status === 'pending').length;

  useFocusEffect(
    useCallback(() => {
      if (q) {
        setSearch(q);
        setFilter('all');
        router.setParams({ q: '' });
      }
    }, [q, router]),
  );

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return state.users
      .filter((row) => {
        if (filter === 'all') return true;
        if (filter === 'pending') return row.status === 'pending';
        return row.role === filter;
      })
      .filter(
        (row) =>
          !query ||
          row.fullName.toLowerCase().includes(query) ||
          (row.email ?? '').toLowerCase().includes(query) ||
          row.mobile.includes(query),
      )
      .sort((a, b) => {
        const statusOrder = { pending: 0, active: 1, suspended: 2 };
        if (statusOrder[a.status] !== statusOrder[b.status]) return statusOrder[a.status] - statusOrder[b.status];
        return a.fullName.localeCompare(b.fullName);
      });
  }, [filter, search, state.users]);

  const save = async () => {
    if (fullName.trim().length < 2) return showToast('Enter the staff name.', 'error');
    if (mobile.replace(/\D/g, '').length < 10) return showToast('Enter a valid mobile number.', 'error');
    if (password.length < 8) return showToast('Password must be at least 8 characters.', 'error');
    if (role === 'bhw' && !purokId) return showToast('Choose a purok for the BHW.', 'error');
    try {
      setSaving(true);
      await addStaff({ fullName, mobile, email: email.trim() || undefined, password, role, purokId: role === 'bhw' ? purokId : null });
      setAddOpen(false);
      setFullName('');
      setMobile('');
      setEmail('');
      showToast('Staff account created.', 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not create the staff account.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const statusTone = (status: 'pending' | 'active' | 'suspended') =>
    status === 'active' ? 'safe' : status === 'pending' ? 'caution' : 'danger';

  return (
    <Screen
      title={t('nav.users')}
      subtitle={`${state.users.length} accounts · ${pendingCount} pending approval${pendingCount === 1 ? '' : 's'}`}
      right={<Button title="Add staff" size="sm" fullWidth={false} icon="person-add-outline" onPress={() => setAddOpen(true)} />}
    >
      <SearchBar value={search} onChangeText={setSearch} placeholder="Search name, email, or mobile" />
      <View style={styles.filters}>
        {([
          ['pending', `Pending (${pendingCount})`],
          ['resident', 'Residents'],
          ['bhw', 'BHW'],
          ['admin', 'Admins'],
          ['all', 'All'],
        ] as [Filter, string][]).map(([value, label]) => (
          <Chip key={value} label={label} active={filter === value} onPress={() => setFilter(value)} />
        ))}
      </View>
      {rows.length ? (
        <View style={styles.list}>
          {rows.map((row) => {
            const purok = findPurok(state, row.purokId);
            const isSelf = row.id === user?.id;
            return (
              <Card key={row.id} style={styles.card}>
                <View style={styles.top}>
                  <Avatar name={row.fullName} size={44} />
                  <View style={styles.titleWrap}>
                    <AppText variant="label" tone="ink">{row.fullName}{isSelf ? ' (you)' : ''}</AppText>
                    <AppText variant="caption" tone="muted">{row.email ?? row.mobile}</AppText>
                    <View style={styles.badges}>
                      <Badge label={roleLabel[row.role]} tone={row.role === 'admin' ? 'water' : row.role === 'bhw' ? 'caution' : 'neutral'} />
                      <Badge label={userStatusLabel[row.status]} tone={statusTone(row.status)} />
                      {purok ? <Badge label={purok.name} tone="neutral" /> : null}
                    </View>
                  </View>
                </View>
                <View style={styles.metaRow}>
                  <AppText variant="caption" tone="muted">Mobile: {row.mobile}</AppText>
                  <AppText variant="caption" tone="muted">Joined {formatDate(row.createdAt)}</AppText>
                </View>
                {!isSelf ? (
                  <View style={styles.actions}>
                    {row.status === 'pending' ? (
                      <Button
                        title="Approve"
                        size="sm"
                        variant="success"
                        icon="checkmark"
                        onPress={async () => {
                          await approveUser(row.id);
                          showToast(`${row.fullName} approved.`, 'success');
                        }}
                      />
                    ) : null}
                    {row.status === 'active' ? (
                      <Button
                        title="Suspend"
                        size="sm"
                        variant="danger"
                        icon="pause-outline"
                        onPress={async () => {
                          await setUserStatus(row.id, 'suspended');
                          showToast(`${row.fullName} suspended.`, 'info');
                        }}
                      />
                    ) : null}
                    {row.status === 'suspended' || row.status === 'pending' ? (
                      <Button
                        title={row.status === 'suspended' ? 'Reactivate' : 'Reject'}
                        size="sm"
                        variant={row.status === 'suspended' ? 'outline' : 'danger'}
                        icon={row.status === 'suspended' ? 'play-outline' : 'close-outline'}
                        onPress={async () => {
                          await setUserStatus(row.id, row.status === 'suspended' ? 'active' : 'suspended');
                          showToast(row.status === 'suspended' ? 'Account reactivated.' : 'Registration rejected.', 'info');
                        }}
                      />
                    ) : null}
                  </View>
                ) : null}
              </Card>
            );
          })}
        </View>
      ) : (
        <Card>
          <EmptyState icon="people-outline" title="No users match" body="Try another filter or search term." />
        </Card>
      )}

      <FormModal
        visible={addOpen}
        title="Add a staff account"
        subtitle="BHW and admin accounts are active immediately. Share the password securely."
        submitLabel="Create account"
        loading={saving}
        onSubmit={save}
        onClose={() => setAddOpen(false)}
      >
        <Input label="Full name" value={fullName} onChangeText={setFullName} icon="person-outline" placeholder="Juana Santos" />
        <Input label="Mobile" value={mobile} onChangeText={setMobile} icon="call-outline" keyboardType="phone-pad" placeholder="0917 123 4567" />
        <Input label="Email (optional)" value={email} onChangeText={setEmail} icon="mail-outline" keyboardType="email-address" autoCapitalize="none" placeholder="staff@watertrack.ph" />
        <Input label="Temporary password" value={password} onChangeText={setPassword} icon="lock-closed-outline" autoCapitalize="none" />
        <View style={styles.field}>
          <AppText variant="label" tone="ink">Role</AppText>
          <View style={styles.chips}>
            <Chip label="BHW / Inspector" active={role === 'bhw'} onPress={() => setRole('bhw')} />
            <Chip label="Barangay Admin" active={role === 'admin'} onPress={() => setRole('admin')} />
          </View>
        </View>
        {role === 'bhw' ? (
          <View style={styles.field}>
            <AppText variant="label" tone="ink">Purok</AppText>
            <View style={styles.chips}>
              {state.puroks.map((purok) => (
                <Chip key={purok.id} label={`${purok.code} · ${purok.name}`} active={purokId === purok.id} onPress={() => setPurokId(purok.id)} />
              ))}
            </View>
          </View>
        ) : null}
      </FormModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  list: { gap: 9 },
  card: { gap: 9 },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  titleWrap: { flex: 1, gap: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  field: { gap: 7 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
});
