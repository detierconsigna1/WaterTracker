import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  UserRound,
  Users,
  UserX,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Avatar } from '@/components/ui/Avatar';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { Input, PasswordInput, Select } from '@/components/ui/Input';
import { StatTile } from '@/components/ui/StatTile';
import { authRepo } from '@/data/repositories/auth';
import { puroksRepo } from '@/data/repositories/puroks';
import { usersRepo } from '@/data/repositories/users';
import type { User, UserStatus } from '@/data/types';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { messageForError } from '@/lib/errors';
import { formatDate, relativeTime } from '@/lib/format';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';

type Filter = 'all' | 'staff' | 'residents' | 'pending';

const STATUS_TONE: Record<UserStatus, BadgeTone> = {
  active: 'safe',
  pending: 'caution',
  suspended: 'danger',
};

export function AdminUsersScreen() {
  const { user: admin } = useAuth();
  const { t, language } = useI18n();
  const { push } = useToast();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [busy, setBusy] = useState<string | null>(null);
  const [selected, setSelected] = useState<User | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [invite, setInvite] = useState({
    fullName: '',
    mobile: '',
    email: '',
    password: '',
    roleId: 'bhw' as 'bhw' | 'admin',
    purokId: '',
  });

  const state = useAsync(async () => {
    const [users, puroks] = await Promise.all([usersRepo.list(), puroksRepo.list()]);
    return { users, puroks };
  }, []);

  const data = state.data;
  const users = data?.users ?? [];
  const puroks = data?.puroks ?? [];

  const purokName = (id: string | null) =>
    data?.puroks.find((purok) => purok.id === id)?.code ?? '—';

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return users
      .filter((row) => {
        if (filter === 'pending') return row.status === 'pending';
        if (filter === 'staff') return row.roleId !== 'resident';
        if (filter === 'residents') return row.roleId === 'resident';
        return true;
      })
      .filter(
        (row) =>
          !search ||
          row.fullName.toLowerCase().includes(search) ||
          (row.mobileNumber ?? '').includes(search),
      );
  }, [users, filter, query]);

  const pending = users.filter((row) => row.status === 'pending');
  const staff = users.filter((row) => row.roleId !== 'resident');

  const setStatus = async (target: User, status: UserStatus) => {
    setBusy(target.id);
    try {
      await usersRepo.setStatus(target.id, status, admin?.id);
      push(
        status === 'active'
          ? `${target.fullName} can now sign in.`
          : status === 'suspended'
            ? `${target.fullName} has been suspended.`
            : `${target.fullName} is active again.`,
        'success',
      );
      setSelected(null);
      state.reload();
    } finally {
      setBusy(null);
    }
  };

  const openInvite = () => {
    setInvite({
      fullName: '',
      mobile: '',
      email: '',
      password: '',
      roleId: 'bhw',
      purokId: puroks[0]?.id ?? '',
    });
    setInviteError(null);
    setInviteOpen(true);
  };

  const createStaff = async () => {
    if (!invite.fullName.trim()) {
      setInviteError('Enter the staff member’s full name.');
      return;
    }
    if (!/^09\d{9}$/.test(invite.mobile.replace(/\D/g, ''))) {
      setInviteError('Enter a valid PH mobile number (09XXXXXXXXX).');
      return;
    }
    if (invite.password.length < 8) {
      setInviteError('Use a temporary password with at least 8 characters.');
      return;
    }
    if (invite.roleId === 'bhw' && !invite.purokId) {
      setInviteError('Choose the purok this BHW will cover.');
      return;
    }

    setCreating(true);
    setInviteError(null);
    try {
      const created = await authRepo.createStaff(
        {
          fullName: invite.fullName,
          mobile: invite.mobile,
          email: invite.email.trim() || undefined,
          password: invite.password,
          roleId: invite.roleId,
          purokId: invite.roleId === 'admin' ? null : invite.purokId,
          language,
        },
        admin?.id,
      );
      push(`${created.fullName} can now sign in with the temporary password.`, 'success');
      setInviteOpen(false);
      state.reload();
    } catch (cause) {
      setInviteError(messageForError(cause, t));
    } finally {
      setCreating(false);
    }
  };

  return (
    <AdminShell>
      <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl leading-tight md:text-3xl">{t('nav.users')}</h1>
          <p className="mt-1 text-sm text-muted">
            Approve BHW and admin accounts, and manage resident access.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name or mobile"
              className="wt-input pl-10"
              aria-label="Search users"
            />
          </div>
          <Button onClick={openInvite} icon={<Plus size={16} />} className="shrink-0">
            New staff
          </Button>
        </div>
      </header>

      {state.loading && <LoadingBlock label={t('common.loading')} rows={4} />}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
            <StatTile icon={<Users size={16} />} label="Total accounts" value={users.length} tone="brand" />
            <StatTile icon={<UserRound size={16} />} label="Residents" value={users.filter((u) => u.roleId === 'resident').length} tone="safe" />
            <StatTile icon={<ShieldCheck size={16} />} label="Staff accounts" value={staff.length} tone="caution" />
            <StatTile icon={<UserCheck size={16} />} label="Awaiting approval" value={pending.length} tone={pending.length ? 'danger' : 'safe'} />
          </div>

          {pending.length > 0 && (
            <section className="mt-5">
              <SectionHeader title="Awaiting approval" subtitle="These staff accounts cannot sign in until approved." />
              <div className="space-y-2">
                {pending.map((row) => (
                  <Card key={row.id} className="flex flex-col gap-3 border-caution/40 bg-caution-soft/40 p-3.5 dark:bg-caution/10 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar name={row.fullName} role={row.roleId} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{row.fullName}</p>
                        <p className="truncate text-xs text-muted">
                          {t(row.roleId === 'admin' ? 'role.admin' : 'role.bhw')} · {purokName(row.purokId)} · {row.mobileNumber}
                        </p>
                        <p className="text-[10px] text-faint">Registered {relativeTime(row.createdAt)}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        loading={busy === row.id}
                        onClick={() => void setStatus(row, 'suspended')}
                        icon={<UserX size={16} />}
                      >
                        Reject
                      </Button>
                      <Button
                        loading={busy === row.id}
                        onClick={() => void setStatus(row, 'active')}
                        icon={<BadgeCheck size={16} />}
                      >
                        Approve
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}

          <section className="mt-5">
            <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1 wt-no-scrollbar">
              {(
                [
                  ['all', 'All'],
                  ['staff', 'Staff'],
                  ['residents', 'Residents'],
                  ['pending', `Pending${pending.length ? ` (${pending.length})` : ''}`],
                ] as Array<[Filter, string]>
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFilter(value)}
                  className={cn(
                    'min-h-[38px] shrink-0 rounded-full border px-3.5 text-xs font-semibold transition',
                    filter === value
                      ? 'border-brand-500 bg-brand-500 text-white'
                      : 'border-line bg-surface text-muted hover:border-brand-200',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <Card>
                <EmptyState icon={<Users size={22} />} title="No accounts match" body="Try a different name or filter." />
              </Card>
            ) : (
              <Card className="overflow-hidden">
                <div className="hidden overflow-x-auto md:block">
                  <table className="wt-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Role</th>
                        <th>Purok</th>
                        <th className="hidden lg:table-cell">Mobile</th>
                        <th>Status</th>
                        <th className="hidden lg:table-cell">Joined</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((row) => (
                        <tr key={row.id}>
                          <td>
                            <div className="flex items-center gap-2.5">
                              <Avatar name={row.fullName} role={row.roleId} size="sm" />
                              <div className="min-w-0">
                                <p className="truncate font-semibold">{row.fullName}</p>
                                <p className="text-[11px] text-faint">{row.householdId ? 'Household linked' : 'Barangay staff'}</p>
                              </div>
                            </div>
                          </td>
                          <td>
                            <Badge tone={row.roleId === 'admin' ? 'caution' : row.roleId === 'bhw' ? 'safe' : 'brand'}>
                              {t(row.roleId === 'admin' ? 'role.admin' : row.roleId === 'bhw' ? 'role.bhw' : 'role.resident')}
                            </Badge>
                          </td>
                          <td className="text-xs text-muted">{purokName(row.purokId)}</td>
                          <td className="hidden whitespace-nowrap text-xs text-muted lg:table-cell">{row.mobileNumber ?? '—'}</td>
                          <td>
                            <Badge tone={STATUS_TONE[row.status]} className="capitalize">{row.status}</Badge>
                          </td>
                          <td className="hidden whitespace-nowrap text-[11px] text-faint lg:table-cell">{formatDate(row.createdAt)}</td>
                          <td className="text-right">
                            <Button variant="ghost" onClick={() => setSelected(row)}>
                              Manage
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="divide-y divide-line md:hidden">
                  {filtered.map((row) => (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => setSelected(row)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-left"
                    >
                      <Avatar name={row.fullName} role={row.roleId} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{row.fullName}</p>
                        <p className="truncate text-[11px] text-muted">
                          {t(row.roleId === 'admin' ? 'role.admin' : row.roleId === 'bhw' ? 'role.bhw' : 'role.resident')} · {purokName(row.purokId)}
                        </p>
                      </div>
                      <Badge tone={STATUS_TONE[row.status]} className="capitalize">{row.status}</Badge>
                    </button>
                  ))}
                </div>
              </Card>
            )}
          </section>
        </>
      )}

      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.fullName ?? 'Account'}
        description={
          selected
            ? `${t(selected.roleId === 'admin' ? 'role.admin' : selected.roleId === 'bhw' ? 'role.bhw' : 'role.resident')} · ${selected.mobileNumber ?? '—'}`
            : undefined
        }
        footer={
          selected && (
            <>
              <Button variant="secondary" onClick={() => setSelected(null)}>
                {t('common.cancel')}
              </Button>
              {selected.status === 'active' ? (
                <Button
                  variant="danger"
                  loading={busy === selected.id}
                  onClick={() => void setStatus(selected, 'suspended')}
                  icon={<UserX size={16} />}
                >
                  Suspend
                </Button>
              ) : (
                <Button
                  loading={busy === selected.id}
                  onClick={() => void setStatus(selected, 'active')}
                  icon={<UserCheck size={16} />}
                >
                  {selected.status === 'pending' ? 'Approve' : 'Reactivate'}
                </Button>
              )}
            </>
          )
        }
      >
        {selected && (
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">Purok</dt>
              <dd className="font-medium">{purokName(selected.purokId)}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">Status</dt>
              <dd>
                <Badge tone={STATUS_TONE[selected.status]} className="capitalize">{selected.status}</Badge>
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">Joined</dt>
              <dd className="font-medium">{formatDate(selected.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">Last seen</dt>
              <dd className="font-medium">{relativeTime(selected.lastSeenAt)}</dd>
            </div>
          </dl>
        )}
      </Dialog>

      <Dialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="New staff account"
        description="Create a BHW or admin login, then share the temporary password securely."
        footer={
          <>
            <Button variant="secondary" onClick={() => setInviteOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button loading={creating} onClick={() => void createStaff()} icon={<Plus size={16} />}>
              Create account
            </Button>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            className="sm:col-span-2"
            label="Full name"
            value={invite.fullName}
            onChange={(event) => setInvite((value) => ({ ...value, fullName: event.target.value }))}
            placeholder="e.g. Liza Mercado"
            required
          />
          <Input
            label="Mobile"
            value={invite.mobile}
            onChange={(event) => setInvite((value) => ({ ...value, mobile: event.target.value }))}
            placeholder="09XXXXXXXXX"
            inputMode="tel"
            required
          />
          <Input
            label="Email (optional)"
            type="email"
            value={invite.email}
            onChange={(event) => setInvite((value) => ({ ...value, email: event.target.value }))}
            placeholder="name@watertrack.ph"
          />
          <Select
            label="Role"
            value={invite.roleId}
            onChange={(event) => {
              const roleId = event.target.value as 'bhw' | 'admin';
              setInvite((value) => ({
                ...value,
                roleId,
                purokId: roleId === 'admin' ? '' : value.purokId || puroks[0]?.id || '',
              }));
            }}
          >
            <option value="bhw">BHW / Inspector</option>
            <option value="admin">Barangay Admin</option>
          </Select>
          <Select
            label="Purok"
            value={invite.purokId}
            onChange={(event) => setInvite((value) => ({ ...value, purokId: event.target.value }))}
            disabled={invite.roleId === 'admin'}
            required={invite.roleId === 'bhw'}
            hint={invite.roleId === 'admin' ? 'Admins cover the whole barangay.' : undefined}
          >
            <option value="">Select purok</option>
            {puroks.map((purok) => (
              <option key={purok.id} value={purok.id}>
                {purok.code} · {purok.name}
              </option>
            ))}
          </Select>
          <PasswordInput
            className="sm:col-span-2"
            label="Temporary password"
            value={invite.password}
            onChange={(event) => setInvite((value) => ({ ...value, password: event.target.value }))}
            hint="At least 8 characters. Ask them to change it after signing in."
            required
          />
          {inviteError && (
            <p className="sm:col-span-2 rounded-xl bg-danger-soft px-3 py-2 text-xs font-medium text-danger-ink">
              {inviteError}
            </p>
          )}
        </div>
      </Dialog>
    </AdminShell>
  );
}
