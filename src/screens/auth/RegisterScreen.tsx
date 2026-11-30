import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Info, MapPin, Phone, UserPlus } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Button } from '@/components/ui/Button';
import { Input, PasswordInput, Select, Textarea } from '@/components/ui/Input';
import { authRepo, normaliseMobile } from '@/data/repositories/auth';
import { puroksRepo } from '@/data/repositories/puroks';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { messageForError } from '@/lib/errors';
import { paths } from '@/routes/paths';

interface FormErrors {
  fullName?: string;
  mobile?: string;
  email?: string;
  purok?: string;
  password?: string;
  consent?: string;
}

export function RegisterScreen() {
  const { t, language } = useI18n();
  const navigate = useNavigate();
  const puroks = useAsync(() => puroksRepo.list(), []);

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [purokId, setPurokId] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (fullName.trim().length < 3) next.fullName = t('auth.nameShort');
    if (!/^09\d{9}$/.test(normaliseMobile(mobile))) next.mobile = t('auth.phoneInvalid');
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (!purokId) next.purok = t('auth.purokRequired');
    if (password.length < 8) next.password = t('auth.passwordShort');
    if (!consent) next.consent = t('auth.consentRequired');
    return next;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      await authRepo.startRegistration({
        fullName: fullName.trim(),
        mobile,
        email: email.trim() || undefined,
        password,
        purokId,
        addressLine: address.trim(),
        language,
      });
      navigate(paths.verify, { replace: true });
    } catch (cause) {
      setSubmitError(messageForError(cause, t));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title={t('auth.registerTitle')}
      subtitle={t('auth.registerSubtitle')}
      footer={
        <>
          {t('auth.alreadyRegistered')}{' '}
          <Link to={paths.login} className="font-semibold text-brand-600 hover:underline">
            {t('auth.signIn')}
          </Link>
        </>
      }
    >
      <div className="mb-4 flex items-start gap-2 rounded-xl bg-brand-50 px-3 py-2.5 text-xs leading-relaxed text-brand-800 dark:bg-brand-900/30 dark:text-brand-100">
        <Info size={15} className="mt-0.5 shrink-0" />
        <span>{t('auth.registerSubtitle')}</span>
      </div>

      {submitError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-danger-ink dark:bg-danger/10 dark:text-danger"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <p className="leading-snug">{submitError}</p>
        </div>
      )}

      <form onSubmit={submit} className="space-y-3.5" noValidate>
        <Input
          label={t('auth.fullName')}
          placeholder={t('auth.fullNamePlaceholder')}
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          autoComplete="name"
          error={errors.fullName}
          required
        />
        <Input
          label={t('auth.mobile')}
          placeholder={t('auth.identifierPlaceholder')}
          value={mobile}
          onChange={(event) => setMobile(event.target.value)}
          inputMode="tel"
          autoComplete="tel"
          icon={<Phone size={17} />}
          hint={t('auth.phoneInvalid')}
          error={errors.mobile}
          required
        />
        <Input
          label={`Email (${t('common.optional')})`}
          type="email"
          placeholder="juan@email.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          error={errors.email}
        />
        <Select
          label={t('auth.purok')}
          value={purokId}
          onChange={(event) => setPurokId(event.target.value)}
          error={errors.purok}
          disabled={puroks.loading}
          required
        >
          <option value="">{t('auth.selectPurok')}</option>
          {(puroks.data ?? []).map((purok) => (
            <option key={purok.id} value={purok.id}>
              {purok.name}
            </option>
          ))}
        </Select>
        <Textarea
          label={`${t('auth.address')} (${t('common.optional')})`}
          placeholder={t('auth.addressPlaceholder')}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          rows={2}
        />
        <PasswordInput
          label={t('auth.password')}
          placeholder={t('auth.passwordPlaceholder')}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          hint={t('auth.passwordHint')}
          error={errors.password}
          required
        />

        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-canvas px-3 py-3">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 rounded border-line accent-brand-500"
          />
          <span className="text-xs leading-relaxed text-muted">{t('auth.consent')}</span>
        </label>
        {errors.consent && <p className="-mt-2 text-xs font-medium text-danger">{errors.consent}</p>}

        <Button type="submit" fullWidth loading={busy} icon={<UserPlus size={18} />} iconRight={<ArrowRight size={18} />}>
          {t('auth.sendOtp')}
        </Button>
      </form>

      <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-faint">
        <MapPin size={14} className="mt-0.5 shrink-0" />
        <span>
          BHW and barangay admin accounts are created or approved by the barangay admin. Residents can
          register directly.
        </span>
      </p>
    </AuthLayout>
  );
}
