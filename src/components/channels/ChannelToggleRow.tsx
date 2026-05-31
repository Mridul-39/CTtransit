import { Lock } from 'lucide-react';
import type { Channel } from '../../data/types';
import { ChannelIcon } from './ChannelIcon';

interface Props {
  channel: Channel;
  enabled: boolean;
  onToggle: (next: boolean) => void;
}

export function ChannelToggleRow({ channel, enabled, onToggle }: Props) {
  const isComingSoon = channel.status === 'coming_soon';
  const isLocked = !!channel.locked;
  const disabled = isComingSoon || isLocked;

  return (
    <div
      className="flex items-center gap-4 px-4 py-3 rounded-2xl"
      style={{
        border: '1px solid #E5E7EB',
        backgroundColor: isComingSoon ? '#F9FAFB' : '#FFFFFF',
        opacity: isComingSoon ? 0.7 : 1,
      }}
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#EAF3EC', color: '#1B4332' }}>
        <ChannelIcon type={channel.type} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm" style={{ color: '#1A1A1A' }}>{channel.name}</span>
          {isLocked && <Lock size={12} style={{ color: '#9CA3AF' }} />}
          {isComingSoon && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider" style={{ backgroundColor: '#F3F4F6', color: '#6B7280' }}>
              Coming soon
            </span>
          )}
        </div>
        <p className="text-xs mt-0.5" style={{ color: '#6B7280' }}>{channel.reachLabel}</p>
      </div>
      <Switch enabled={enabled} disabled={disabled} onChange={onToggle} />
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
      className="relative inline-flex items-center h-6 w-11 rounded-full transition-colors flex-shrink-0 disabled:cursor-not-allowed"
      style={{
        backgroundColor: enabled ? '#1B4332' : '#D1D5DB',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <span
        className="inline-block w-4 h-4 rounded-full bg-white transition-transform"
        style={{ transform: enabled ? 'translateX(24px)' : 'translateX(4px)' }}
      />
    </button>
  );
}
