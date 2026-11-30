import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormModal } from '@/components/ui/FormModal';
import { Input } from '@/components/ui/Input';
import { Screen } from '@/components/ui/Screen';
import { useToast } from '@/components/ui/Toast';
import { advisoriesForUser, findPurok, findUser } from '@/data/selectors';
import { useApp } from '@/data/store';
import type { AdvisorySeverity, AdvisoryType } from '@/data/types';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/ThemeProvider';
import { ADVISORY_TYPES, SEVERITIES } from '@/utils/constants';
import { timeAgo } from '@/utils/format';
import { advisorySeverityLabel, advisoryTypeLabel } from '@/utils/labels';

type Filter = 'all' | AdvisorySeverity;

export function AdvisoriesScreen() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { state, user, addAdvisory, setAdvisoryActive } = useApp();
  const { showToast } = useToast();
  const [filter, setFilter] = useState<Filter>('all');
  const [publishOpen, setPublishOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [type, setType] = useState<AdvisoryType>('general');
  const [severity, setSeverity] = useState<AdvisorySeverity>('info');
  const [purokId, setPurokId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const all = user?.role === 'admin'
      ? [...state.advisories].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      : advisoriesForUser(state, user);
    return filter === 'all' ? all : all.filter((advisory) => advisory.severity === filter);
  }, [filter, state, user]);

  const save = async () => {
    if (title.trim().length < 4) return showToast('Enter an advisory title.', 'error');
    if (body.trim().length < 12) return showToast('Write a clear advisory message.', 'error');
    try {
      setSaving(true);
      await addAdvisory({ title, body, type, severity, purokId });
      setPublishOpen(false);
      setTitle('');
      setBody('');
      showToast(t('settings.advisoryPublished'), 'success');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not publish the advisory.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      title={t('resident.advisories')}
      subtitle="Barangay-wide and purok-specific water and health alerts."
      back
      right={
        user?.role === 'admin' ? (
          <Button title="Publish" size="sm" fullWidth={false} icon="megaphone-outline" onPress={() => setPublishOpen(true)} />
        ) : undefined
      }
    >
      <View style={styles.filters}>
        <Chip label="All" active={filter === 'all'} onPress={() => setFilter('all')} />
        {SEVERITIES.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            active={filter === option.value}
            tone={option.value === 'critical' ? 'danger' : option.value === 'warning' ? 'caution' : 'water'}
            onPress={() => setFilter(option.value)}
          />
        ))}
      </View>
      {rows.length ? (
        <View style={styles.list}>
          {rows.map((advisory) => {
            const purok = advisory.purokId ? findPurok(state, advisory.purokId) : null;
            const author = findUser(state, advisory.createdBy);
            const tone = advisory.severity === 'critical' ? 'danger' : advisory.severity === 'warning' ? 'caution' : 'water';
            return (
              <Card key={advisory.id} style={[styles.card, { borderLeftWidth: 4, borderLeftColor: advisory.severity === 'critical' ? colors.danger : advisory.severity === 'warning' ? colors.caution : colors.water }]}>
                <View style={styles.top}>
                  <View style={styles.titleWrap}>
                    <View style={styles.badges}>
                      <Badge label={advisorySeverityLabel[advisory.severity]} tone={tone} />
                      <Badge label={advisoryTypeLabel[advisory.type]} tone="neutral" />
                      <Badge label={purok?.name ?? 'All puroks'} tone="neutral" />
                      {!advisory.active ? <Badge label="Archived" tone="neutral" /> : null}
                    </View>
                    <AppText variant="h3" tone="ink">
                      {advisory.title}
                    </AppText>
                  </View>
                  <Ionicons
                    name={advisory.severity === 'critical' ? 'warning-outline' : 'megaphone-outline'}
                    size={22}
                    color={advisory.severity === 'critical' ? colors.danger : colors.water}
                  />
                </View>
                <AppText variant="body" tone="text">
                  {advisory.body}
                </AppText>
                <View style={styles.bottom}>
                  <AppText variant="caption" tone="muted">
                    {author?.fullName ?? 'Barangay staff'} · {timeAgo(advisory.createdAt)}
                  </AppText>
                  {user?.role === 'admin' ? (
                    <Button
                      title={advisory.active ? 'Archive' : 'Reactivate'}
                      size="sm"
                      variant={advisory.active ? 'outline' : 'secondary'}
                      fullWidth={false}
                      onPress={async () => {
                        await setAdvisoryActive(advisory.id, !advisory.active);
                        showToast(advisory.active ? 'Advisory archived.' : 'Advisory reactivated.', 'success');
                      }}
                    />
                  ) : null}
                </View>
              </Card>
            );
          })}
        </View>
      ) : (
        <Card>
          <EmptyState icon="megaphone-outline" title="No advisories match" body="New barangay advisories will appear here." />
        </Card>
      )}

      <FormModal
        visible={publishOpen}
        title={t('settings.newAdvisory')}
        subtitle="Residents and BHW in the selected audience get an in-app notification."
        submitLabel={t('settings.publish')}
        loading={saving}
        onSubmit={save}
        onClose={() => setPublishOpen(false)}
      >
        <Input label={t('settings.advisoryTitle')} value={title} onChangeText={setTitle} placeholder="e.g. Boil water before drinking" icon="megaphone-outline" />
        <Input label={t('settings.advisoryBody')} value={body} onChangeText={setBody} placeholder="What happened, what to do, and until when." multiline />
        <View style={styles.field}>
          <AppText variant="label" tone="ink">
            Type
          </AppText>
          <View style={styles.chips}>
            {ADVISORY_TYPES.map((option) => (
              <Chip key={option.value} label={option.label} active={type === option.value} onPress={() => setType(option.value)} />
            ))}
          </View>
        </View>
        <View style={styles.field}>
          <AppText variant="label" tone="ink">
            Severity
          </AppText>
          <View style={styles.chips}>
            {SEVERITIES.map((option) => (
              <Chip
                key={option.value}
                label={option.label}
                active={severity === option.value}
                tone={option.value === 'critical' ? 'danger' : option.value === 'warning' ? 'caution' : 'water'}
                onPress={() => setSeverity(option.value)}
              />
            ))}
          </View>
        </View>
        <View style={styles.field}>
          <AppText variant="label" tone="ink">
            Audience
          </AppText>
          <View style={styles.chips}>
            <Chip label="All puroks" active={purokId === null} onPress={() => setPurokId(null)} />
            {state.puroks.map((purok) => (
              <Chip key={purok.id} label={`${purok.code} · ${purok.name}`} active={purokId === purok.id} onPress={() => setPurokId(purok.id)} />
            ))}
          </View>
        </View>
      </FormModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  list: { gap: 9 },
  card: { gap: 9 },
  top: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  titleWrap: { flex: 1, gap: 5 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 5 },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' },
  field: { gap: 7 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
});
