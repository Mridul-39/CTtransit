import type { DeliveryStatus } from '../../data/types';

const STYLES: Record<DeliveryStatus, { bg: string; fg: string; label: string }> = {
  sent: { bg: '#DCFCE7', fg: '#15803D', label: 'Sent' },
  pending: { bg: '#FEF3C7', fg: '#92400E', label: 'Pending' },
  failed: { bg: '#FEE2E2', fg: '#B91C1C', label: 'Failed' },
};

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  const s = STYLES[status];
  return (
    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: s.bg, color: s.fg }}>
      {s.label}
    </span>
  );
}
