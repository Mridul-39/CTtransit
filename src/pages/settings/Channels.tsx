import { useState } from 'react';
import { Copy, ExternalLink, Share2 } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { ChannelCard } from '../../components/channels/ChannelCard';

export function Channels() {
  const { channels, updateChannel } = useApp();
  const [copied, setCopied] = useState(false);

  // The public subscribe URL — what the agency shares with riders.
  // In dev this is localhost; in production Vercel injects the deployed origin.
  const subscribeUrl = `${window.location.origin}/subscribe`;

  const copyUrl = () => {
    navigator.clipboard.writeText(subscribeUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader
        title="Channels"
        subtitle="Manage where your alerts are published. New channels are added by Exemplifi as platform-level adapters."
      />

      {/* Share-with-riders callout — surfaces the public subscribe URL so agency staff can put it on their website, QR codes, social, etc. */}
      <section className="rounded-3xl p-6 shadow-sm mb-6" style={{ backgroundColor: '#1B4332', color: '#FFFFFF' }}>
        <div className="flex items-start gap-4 flex-wrap">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
            <Share2 size={22} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-semibold text-base mb-1">Share with your riders</h2>
            <p className="text-sm opacity-80 mb-3">
              Put this link on your website, QR codes at stops, and social posts. Riders subscribe by route and get every alert by email — no app to download.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 max-w-xl">
              <input
                type="text"
                readOnly
                value={subscribeUrl}
                className="flex-1 px-4 py-2.5 rounded-2xl text-sm font-mono"
                style={{ backgroundColor: 'rgba(0,0,0,0.25)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)' }}
                onClick={e => e.currentTarget.select()}
              />
              <button
                onClick={copyUrl}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold flex-shrink-0"
                style={{ backgroundColor: '#FFFFFF', color: '#1B4332' }}
              >
                <Copy size={14} /> {copied ? 'Copied!' : 'Copy link'}
              </button>
              <a
                href={subscribeUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold flex-shrink-0"
                style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.25)' }}
              >
                Preview <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {channels.map(ch => (
          <ChannelCard
            key={ch.id}
            channel={ch}
            onToggle={next => updateChannel(ch.id, { enabled: next })}
          />
        ))}
      </div>

      <p className="mt-8 text-center text-xs" style={{ color: '#9CA3AF' }}>
        Channel adapter framework · Powered by Exemplifi Transit
      </p>
    </div>
  );
}
