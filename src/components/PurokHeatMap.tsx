import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { PurokPulse } from '@/data/types';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { relativeTime } from '@/lib/format';
import { HEAT_LABEL_KEY } from '@/lib/labels';
import type { HeatLevel } from '@/domain/pulse';

const HEAT_COLOR: Record<HeatLevel, string> = {
  good: '#0FA36B',
  caution: '#E39A02',
  problem: '#D8382B',
  nodata: '#8A9BA6',
};

const escapeHtml = (value: string): string =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character] ?? character,
  );

export function PurokHeatMap({
  pulses,
  selectedId,
  onSelect,
  className,
  heightClass = 'h-[340px] md:h-[440px]',
}: {
  pulses: PurokPulse[];
  selectedId?: string | null;
  onSelect?: (purokId: string) => void;
  className?: string;
  heightClass?: string;
}) {
  const { t, language } = useI18n();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const fittedRef = useRef(false);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  // Create the map once. Leaflet owns this DOM node; React never re-renders it.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
    map.setView([14.1691, 121.2411], 15);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      fittedRef.current = false;
    };
  }, []);

  // Draw purok circles + pins. Depends on language because popups are localized.
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    pulses.forEach((pulse) => {
      const color = HEAT_COLOR[pulse.heat];
      const lastLine = pulse.lastRatingAt
        ? t('map.lastUpdated', { time: relativeTime(pulse.lastRatingAt) })
        : t('map.noData');
      const popup = `
        <div style="min-width:180px;font-family:inherit;line-height:1.35">
          <div style="font-size:10px;font-weight:700;letter-spacing:.08em;color:#64748b">${escapeHtml(pulse.code)}</div>
          <div style="font-size:14px;font-weight:700;margin-top:2px;color:#0f172a">${escapeHtml(pulse.name)}</div>
          <div style="display:flex;align-items:center;gap:6px;margin-top:7px;font-size:12px;font-weight:600;color:#334155">
            <span style="display:inline-block;width:8px;height:8px;border-radius:999px;background:${color}"></span>
            ${escapeHtml(t(HEAT_LABEL_KEY[pulse.heat]))}
          </div>
          <div style="margin-top:6px;font-size:12px;color:#334155">${escapeHtml(
            t('map.reporting', {
              reporting: pulse.householdsReporting,
              total: pulse.householdsTotal,
            }),
          )}</div>
          <div style="margin-top:3px;font-size:11px;color:#64748b">${escapeHtml(
            t('map.ratings', { count: pulse.totalRatings }),
          )}</div>
          <div style="margin-top:2px;font-size:11px;color:#64748b">${escapeHtml(lastLine)}</div>
        </div>`;

      const radius = 75 + Math.min(60, pulse.householdsTotal * 5);
      L.circle([pulse.lat, pulse.lng], {
        radius,
        color,
        weight: 2,
        fillColor: color,
        fillOpacity: 0.18,
      })
        .addTo(layer)
        .bindPopup(popup)
        .on('click', () => onSelectRef.current?.(pulse.purokId));

      const icon = L.divIcon({
        className: 'wt-map-marker',
        html: `<div class="wt-map-pin" style="background:${color}"><span>${escapeHtml(pulse.code)}</span></div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 29],
        popupAnchor: [0, -24],
      });

      L.marker([pulse.lat, pulse.lng], { icon, title: pulse.name })
        .addTo(layer)
        .bindPopup(popup)
        .on('click', () => onSelectRef.current?.(pulse.purokId));
    });

    if (!fittedRef.current && pulses.length > 0) {
      const bounds = L.latLngBounds(pulses.map((pulse) => [pulse.lat, pulse.lng] as [number, number]));
      map.fitBounds(bounds.pad(0.28), { maxZoom: 16 });
      fittedRef.current = true;
    }
  }, [pulses, language, t]);

  // Keep the selected purok in view when the list or a deep link changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedId) return;
    const selected = pulses.find((pulse) => pulse.purokId === selectedId);
    if (selected) {
      map.flyTo([selected.lat, selected.lng], 16, { duration: 0.55 });
    }
  }, [selectedId, pulses]);

  return (
    <div className={cn('relative overflow-hidden rounded-2xl border border-line bg-canvas', className)}>
      <div
        ref={containerRef}
        className={cn('wt-map-canvas w-full', heightClass)}
        role="application"
        aria-label={t('map.title')}
      />
      {pulses.length === 0 && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center bg-canvas/80 p-6 text-center">
          <p className="text-sm font-medium text-muted">{t('map.noData')}</p>
        </div>
      )}
    </div>
  );
}
