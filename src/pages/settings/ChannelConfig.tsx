import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Copy, Save, ExternalLink, Bell } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { ChannelIcon } from '../../components/channels/ChannelIcon';

export function ChannelConfig() {
  const { id } = useParams();
  const { channels, updateChannel } = useApp();
  const channel = channels.find(c => c.id === id);

  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!channel) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <Link to="/settings/channels" className="inline-flex items-center gap-1.5 text-sm mb-4 hover:underline" style={{ color: '#1B4332' }}>
          <ArrowLeft size={14} /> Back
        </Link>
        <p style={{ color: '#6B7280' }}>Channel not found.</p>
      </div>
    );
  }

  const [config, setConfig] = useState(channel.config);

  const inputCls = 'w-full px-4 py-3 rounded-2xl text-sm focus:outline-none';
  const inputStyle = { border: '1px solid #E5E7EB', color: '#1A1A1A', backgroundColor: '#FFFFFF' };

  const setField = (key: string, value: string | boolean) =>
    setConfig(prev => ({ ...prev, [key]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateChannel(channel.id, { config });
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const copyFeedUrl = () => {
    const url = String(config.feedUrl ?? '');
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <Link to="/settings/channels" className="inline-flex items-center gap-1.5 text-sm mb-4 hover:underline" style={{ color: '#1B4332' }}>
        <ArrowLeft size={14} /> Back
      </Link>
      <PageHeader title={`Configure ${channel.name}`} subtitle="Channel-specific settings for this delivery channel." />

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-3xl p-7 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ backgroundColor: '#EAF3EC', color: '#1B4332' }}>
              <ChannelIcon type={channel.type} />
            </div>
            <div>
              <h2 className="font-semibold text-base" style={{ color: '#1A1A1A' }}>{channel.name}</h2>
              <p className="text-xs mt-0.5" style={{ color: '#6B7280' }}>{channel.reachLabel}</p>
            </div>
          </div>

          {channel.type === 'email_sms' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Sender Name</label>
                <input type="text" className={inputCls} style={inputStyle}
                  value={String(config.senderName ?? '')}
                  onChange={e => setField('senderName', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Reply-to Email</label>
                <input type="email" className={inputCls} style={inputStyle}
                  value={String(config.replyTo ?? '')}
                  onChange={e => setField('replyTo', e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>SMS Sender ID</label>
                <input type="text" className={inputCls} style={inputStyle}
                  value={String(config.smsSenderId ?? '')}
                  onChange={e => setField('smsSenderId', e.target.value)} />
              </div>
              <div className="md:col-span-2 rounded-2xl p-4" style={{ backgroundColor: '#EAF3EC', border: '1px solid #BBF7D0' }}>
                <p className="text-sm font-medium mb-2" style={{ color: '#166534' }}>Subscriber management</p>
                <p className="text-xs mb-3" style={{ color: '#166534' }}>
                  Riders subscribe to alerts by route on your public subscribe page.
                </p>
                <Link to="/subscribe" target="_blank" className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline" style={{ color: '#1B4332' }}>
                  Open public subscribe page <ExternalLink size={12} />
                </Link>
              </div>
              <label className="md:col-span-2 flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(config.allowRouteSubscriptions ?? true)}
                  onChange={e => setField('allowRouteSubscriptions', e.target.checked)}
                />
                <span className="text-sm" style={{ color: '#1A1A1A' }}>Allow riders to subscribe to specific routes</span>
              </label>
            </div>
          )}

          {channel.type === 'gtfs_rt' && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Feed URL (read-only, auto-generated)</label>
                <div className="flex gap-2">
                  <input type="text" readOnly className={inputCls + ' font-mono text-xs'} style={inputStyle}
                    value={String(config.feedUrl ?? '')} />
                  <button type="button" onClick={copyFeedUrl}
                    className="flex items-center gap-1.5 px-4 py-3 rounded-2xl text-sm font-medium hover:opacity-90"
                    style={{ border: '1px solid #E5E7EB', color: copied ? '#16A34A' : '#1B4332', backgroundColor: '#FFFFFF' }}>
                    <Copy size={14} /> {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
              <div className="rounded-2xl p-4" style={{ backgroundColor: '#EAF3EC', border: '1px solid #BBF7D0' }}>
                <p className="text-sm" style={{ color: '#166534' }}>
                  This feed is generated automatically from your active alerts and consumed by transit apps (Google Maps, Transit, etc.). No setup required.
                </p>
              </div>
              <div>
                <Link to="/settings/api-keys" className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline" style={{ color: '#1B4332' }}>
                  Feed uses your existing API key →
                </Link>
              </div>
            </div>
          )}

          {channel.type === 'website' && (
            <div className="rounded-2xl p-4" style={{ backgroundColor: '#EAF3EC', border: '1px solid #BBF7D0' }}>
              <p className="text-sm" style={{ color: '#166534' }}>
                Alerts publish to your website automatically via the embedded Web Module. No configuration needed.
              </p>
            </div>
          )}

          {channel.type === 'twitter' && (
            <div className="space-y-4">
              <div className="rounded-2xl p-4" style={{ backgroundColor: '#F9FAFB', border: '1px solid #E5E7EB' }}>
                <p className="text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Why this is on the roadmap</p>
                <p className="text-xs leading-relaxed mb-3" style={{ color: '#6B7280' }}>
                  Twitter's API moved to a paid model in 2023. Direct posting requires a $100/month Basic tier per tenant. We're evaluating two paths:
                </p>
                <ul className="text-xs leading-relaxed space-y-2 ml-4" style={{ color: '#6B7280', listStyleType: 'disc' }}>
                  <li><strong style={{ color: '#1A1A1A' }}>Direct integration</strong> — Exemplifi pays the API fee, included in your subscription. Simplest experience.</li>
                  <li><strong style={{ color: '#1A1A1A' }}>Webhook channel</strong> — paste a Zapier/Make/IFTTT URL, alerts get forwarded there, you handle posting downstream. Free, more flexible (works for Slack, Discord, Bluesky, anything).</li>
                </ul>
              </div>
              <button type="button" onClick={() => alert("Got it — we'll prioritize Twitter when more agencies request it.")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-medium"
                style={{ border: '1px solid #E5E7EB', color: '#1B4332', backgroundColor: '#FFFFFF' }}>
                <Bell size={14} /> Request this channel
              </button>
            </div>
          )}

          {channel.type === 'push' && (
            <div className="space-y-4">
              <div className="rounded-2xl p-4" style={{ backgroundColor: '#F9FAFB', border: '1px solid #E5E7EB' }}>
                <p className="text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Why this is on the roadmap</p>
                <p className="text-xs leading-relaxed mb-3" style={{ color: '#6B7280' }}>
                  Push notifications come in two flavors. We support both as separate adapters:
                </p>
                <ul className="text-xs leading-relaxed space-y-2 ml-4" style={{ color: '#6B7280', listStyleType: 'disc' }}>
                  <li><strong style={{ color: '#1A1A1A' }}>Web Push</strong> — works in any modern browser via Service Workers + VAPID keys. Riders click "Subscribe" once and get push alerts even when your site is closed. ~1 week of engineering.</li>
                  <li><strong style={{ color: '#1A1A1A' }}>Mobile Push</strong> — requires integration with your existing mobile app (or a new PWA). Uses FCM (Android) + APNs (iOS).</li>
                </ul>
              </div>
              <button type="button" onClick={() => alert("Got it — we'll prioritize push when more agencies request it.")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-medium"
                style={{ border: '1px solid #E5E7EB', color: '#1B4332', backgroundColor: '#FFFFFF' }}>
                <Bell size={14} /> Request this channel
              </button>
            </div>
          )}
        </section>

        {(channel.type === 'email_sms' || channel.type === 'gtfs_rt') && (
          <div className="flex items-center gap-3 pb-4">
            <button type="submit" className="flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold text-white hover:opacity-90" style={{ backgroundColor: '#1B4332' }}>
              <Save size={15} /> Save Changes
            </button>
            {saved && <span className="text-sm font-medium" style={{ color: '#16A34A' }}>✓ Configuration saved</span>}
          </div>
        )}
      </form>
    </div>
  );
}
