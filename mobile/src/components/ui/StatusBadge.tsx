import React from 'react';
import { statusTone } from '../../theme/colors';
import { Badge, type BadgeTone } from './Badge';

export function StatusBadge({ label, status, tone }: { label: string; status?: string; tone?: BadgeTone }) {
  return <Badge label={label} tone={tone ?? (status ? statusTone(status) : 'neutral')} />;
}
