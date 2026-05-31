import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Channel } from '../../data/types';
import { ChannelIcon } from './ChannelIcon';

interface Props {
  channel: Channel;
  onToggle: (next: boolean) => void;
}

function fmt(iso?: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
}

export function ChannelCard({ channel, onToggle }: Props) {
  const isComingSoon = channel.status === 'coming_soon';
  const isLocked = !!channel.locked;
  const toggleDisabled = isComingSoon || isLocked;

  const statusPill = (() => {
    if (channel.status === 'connected')
      return { label: 'Connected', bg: '#DCFCE7', fg: '#15803D' };
    if (channel.status === 'coming_soon')
      return { label: 'Coming soon', bg: '#F3F4F6', fg: '#6B7280' };
    return { label: 'Not configured', bg: '#FEF3C7', fg: '#92400E' };
  })();

  return (
    <div
      className="rounded-3xl p-5 shadow-sm flex flex-col"
      style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', opacity: isComingSoon ? 0.85 : 1 }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#EAF3EC', color: '#1B4332' }}>
          <ChannelIcon type={channel.type} size={20} />
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: statusPill.bg, color: statusPill.fg }}>
          {statusPill.label}
        </span>
      </div>

      <h3 className="font-semibold text-base mb-1" style={{ color: '#1A1A1A' }}>{channel.name}</h3>
      <p className="text-sm mb-4" style={{ color: '#6B7280' }}>{channel.reachLabel}</p>

      <div className="text-xs space-y-1 mb-4" style={{ color: '#6B7280' }}>
        <div><span className="font-medium" style={{ color: '#374151' }}>Last delivery:</span> {fmt(channel.lastDeliveryAt)}</div>
      </div>

      <div className="flex items-center justify-between mt-auto pt-3" style={{ borderTop: '1px solid #F3F4F6' }}>
        <label className={`flex items-center gap-2 text-sm ${toggleDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
          <Switch enabled={channel.enabled} disabled={toggleDisabled} onChange={onToggle} />
          <span style={{ color: '#6B7280' }}>{channel.enabled ? 'Enabled' : 'Disabled'}</span>
        </label>
        <Link
          to={`/settings/channels/${channel.id}`}
          className="inline-flex items-center gap-1 text-sm font-semibold hover:underline"
          style={{ color: '#1B4332' }}
        >
          Configure <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}

function Switch({ enabled, disabled, onChange }: { enabled: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      disabled={disabled}
      onClick={() => onChange(!enabled)}
      className="relative inline-flex items-center h-5 w-9 rounded-full transition-colors disabled:cursor-not-allowed"
      style={{
        backgroundColor: enabled ? '#1B4332' : '#D1D5DB',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <span
        className="inline-block w-3.5 h-3.5 rounded-full bg-white transition-transform"
        style={{ transform: enabled ? 'translateX(20px)' : 'translateX(3px)' }}
      />
    </button>
  );
}
