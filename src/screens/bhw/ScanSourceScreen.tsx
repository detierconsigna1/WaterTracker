import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import jsQR from 'jsqr';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  QrCode,
  Search,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { SourceStatusBadge } from '@/components/SourceStatusBadge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { puroksRepo } from '@/data/repositories/puroks';
import { sourcesRepo } from '@/data/repositories/sources';
import type { Purok, WaterSource } from '@/data/types';
import { purokShortName } from '@/domain/source';
import { useI18n } from '@/i18n';
import { useAuth } from '@/providers/AuthProvider';
import { sourceDetailPath, sourceTestPath } from '@/routes/paths';

export function ScanSourceScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const role = user?.role ?? 'bhw';
  const Shell = role === 'admin' ? AdminShell : MobileShell;
  const [manual, setManual] = useState('');
  const [found, setFound] = useState<WaterSource | null>(null);
  const [purok, setPurok] = useState<Purok | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [looking, setLooking] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const handledRef = useRef(false);

  const stopCamera = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setScanning(false);
  }, []);

  const lookup = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text) return;
      stopCamera();
      setLooking(true);
      setError(null);
      setCameraError(null);
      setFound(null);
      setPurok(null);
      try {
        const source = await sourcesRepo.byQr(text);
        if (!source || !source.isActive) {
          setError(t('scan.notFound'));
          return;
        }
        if (user?.role === 'bhw' && source.purokId !== user.purokId) {
          setError(t('test.outsidePurok'));
          return;
        }
        setFound(source);
        setPurok(await puroksRepo.get(source.purokId));
      } catch {
        setError(t('error.generic'));
      } finally {
        setLooking(false);
      }
    },
    [stopCamera, t, user?.purokId, user?.role],
  );

  const tick = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !streamRef.current) return;

    if (video.readyState >= video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const image = context.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(image.data, image.width, image.height, {
          inversionAttempts: 'dontInvert',
        });
        if (code?.data && !handledRef.current) {
          handledRef.current = true;
          void lookup(code.data);
          return;
        }
      }
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [lookup]);

  const startCamera = async () => {
    setCameraError(null);
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(t('scan.cameraUnsupported'));
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      handledRef.current = false;
      const video = videoRef.current;
      if (!video) {
        stopCamera();
        return;
      }
      video.srcObject = stream;
      await video.play();
      setScanning(true);
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      stopCamera();
      setCameraError(t('scan.cameraDenied'));
    }
  };

  useEffect(() => () => stopCamera(), [stopCamera]);

  return (
    <Shell>
      <header className="mb-4">
        <h1 className="text-2xl leading-tight">{t('scan.title')}</h1>
        <p className="mt-1 max-w-[48ch] text-sm text-muted">{t('scan.subtitle')}</p>
      </header>

      {found && (
        <Card className="mb-3 border-safe/30 p-4">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-safe-soft text-safe dark:bg-safe/15">
              <CheckCircle2 size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-safe">
                {t('scan.found')}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] font-semibold text-faint">{found.code}</span>
                <SourceStatusBadge status={found.status} />
              </div>
              <p className="mt-1 text-sm font-semibold">{found.name}</p>
              <p className="mt-0.5 text-[11px] text-muted">
                {purok
                  ? `${purok.code} · ${purokShortName(purok.name)}`
                  : found.locationDesc ?? '—'}
              </p>
            </div>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Link to={sourceTestPath(role, found.id)} className="wt-btn-primary">
              {t('scan.logTest')}
            </Link>
            <Link to={sourceDetailPath(role, found.id)} className="wt-btn-secondary">
              {t('scan.openProfile')}
            </Link>
          </div>
          <Button
            variant="ghost"
            fullWidth
            className="mt-2"
            onClick={() => {
              setFound(null);
              setPurok(null);
              setManual('');
              setError(null);
            }}
          >
            {t('scan.scanAgain')}
          </Button>
        </Card>
      )}

      {error && (
        <Card className="mb-3 border-danger/30 p-4">
          <p className="text-sm font-medium text-danger">{error}</p>
        </Card>
      )}

      <Card className="mb-3 p-4">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-ink">
          <video
            ref={videoRef}
            className={`h-full w-full object-cover ${scanning ? 'opacity-100' : 'opacity-0'}`}
            playsInline
            muted
          />
          {scanning && (
            <div className="pointer-events-none absolute inset-8 rounded-2xl border-2 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
          )}
          {!scanning && (
            <div className="absolute inset-0 grid place-items-center p-6 text-center text-white/80">
              <div>
                <QrCode size={42} className="mx-auto" />
                <p className="mt-2 max-w-[28ch] text-xs leading-relaxed">{t('scan.cameraHint')}</p>
              </div>
            </div>
          )}
        </div>
        <canvas ref={canvasRef} className="hidden" />

        {cameraError && (
          <p className="mt-3 rounded-xl bg-danger-soft px-3 py-2 text-xs font-medium text-danger-ink">
            {cameraError}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {!scanning ? (
            <Button onClick={() => void startCamera()} icon={<Camera size={17} />}>
              {t('scan.start')}
            </Button>
          ) : (
            <Button variant="secondary" onClick={stopCamera} icon={<CameraOff size={17} />}>
              {t('scan.stop')}
            </Button>
          )}
          <p className="text-[11px] text-muted">
            {scanning ? t('scan.cameraReady') : t('scan.cameraHint')}
          </p>
        </div>
      </Card>

      <Card className="p-4">
        <SectionHeader title={t('scan.manualTitle')} subtitle={t('scan.manualHint')} />
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            void lookup(manual);
          }}
        >
          <Input
            className="flex-1"
            value={manual}
            onChange={(event) => setManual(event.target.value)}
            placeholder={t('scan.manualPlaceholder')}
            aria-label={t('scan.manualPlaceholder')}
            autoCapitalize="characters"
            autoCorrect="off"
          />
          <Button type="submit" loading={looking} icon={<Search size={16} />}>
            {t('scan.lookup')}
          </Button>
        </form>
        <p className="mt-2 text-[10px] text-faint">{t('scan.demoHint')}</p>
      </Card>
    </Shell>
  );
}
