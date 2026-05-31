import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Send, Users, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { DataTable, type Column } from '../../components/DataTable';
import { DeliveryStatusBadge } from '../../components/channels/DeliveryStatusBadge';
import { ChannelIcon } from '../../components/channels/ChannelIcon';
import type { AlertDelivery as DeliveryRow } from '../../data/types';

function fmtTime(iso?: string) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
}

export function AlertDelivery() {
  const { id } = useParams();
  const { alerts, channels, deliveries } = useApp();

  const alertRow = alerts.find(a => a.id === id);
  const rows = deliveries.filter(d => d.alertId === id);

  if (!alertRow) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <Link to="/alerts" className="inline-flex items-center gap-1.5 text-sm mb-4 hover:underline" style={{ color: '#1B4332' }}>
          <ArrowLeft size={14} /> Back
        </Link>
        <p style={{ color: '#6B7280' }}>Alert not found.</p>
      </div>
    );
  }

  const totalReach = rows.reduce((sum, r) => sum + (r.reach ?? 0), 0);
  const sentCount = rows.filter(r => r.status === 'sent').length;
  const firstSent = rows.find(r => r.sentAt)?.sentAt;

  const columns: Column<DeliveryRow>[] = [
    {
      key: 'channel',
      header: 'Channel',
      render: row => {
        const ch = channels.find(c => c.id === row.channelId);
        return (
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#EAF3EC', color: '#1B4332' }}>
              <ChannelIcon type={ch?.type ?? 'website'} size={14} />
            </div>
            <span className="font-medium" style={{ color: '#1A1A1A' }}>{ch?.name ?? row.channelId}</span>
          </div>
        );
      },
    },
    { key: 'status', header: 'Status', render: row => <DeliveryStatusBadge status={row.status} /> },
    { key: 'sentAt', header: 'Sent At', render: row => <span style={{ color: '#6B7280' }}>{fmtTime(row.sentAt)}</span> },
    {
      key: 'reach',
      header: 'Reach',
      render: row => (
        <span style={{ color: '#1A1A1A' }}>
          {row.reach != null ? row.reach.toLocaleString() : '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: row => (
        <button
          onClick={() => alert(`Resend to ${row.channelId} — wired in /api/publish.`)}
          className="inline-flex items-center gap-1 p-1.5 rounded-lg hover:bg-[#F5F6F5] transition-colors"
          style={{ color: row.status === 'failed' ? '#EF4444' : '#6B7280' }}
          title="Resend"
        >
          <RefreshCw size={14} />
        </button>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <Link to="/alerts" className="inline-flex items-center gap-1.5 text-sm mb-4 hover:underline" style={{ color: '#1B4332' }}>
        <ArrowLeft size={14} /> Back to alerts
      </Link>
      <PageHeader title="Delivery Status" subtitle={alertRow.title} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Stat icon={Users} label="Total reach" value={totalReach.toLocaleString()} />
        <Stat icon={CheckCircle2} label="Channels delivered" value={`${sentCount} of ${rows.length}`} />
        <Stat icon={Send} label="First sent" value={firstSent ? fmtTime(firstSent) : '—'} />
      </div>

      {rows.length === 0 ? (
        <div className="rounded-3xl p-12 text-center" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <p className="text-sm" style={{ color: '#6B7280' }}>No deliveries yet. Publish this alert to send it out.</p>
        </div>
      ) : (
        <DataTable columns={columns} data={rows} title="Per-channel deliveries" emptyMessage="No deliveries yet." />
      )}

      <div className="mt-5 rounded-3xl p-4 flex items-start gap-3" style={{ backgroundColor: '#F9FAFB', border: '1px solid #E5E7EB' }}>
        <Send size={16} className="flex-shrink-0 mt-0.5" style={{ color: '#6B7280' }} />
        <p className="text-sm" style={{ color: '#6B7280' }}>
          <strong>Per-channel open and click analytics coming soon.</strong> Track which channels drove the most engagement and refine targeting over time.
        </p>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
  return (
    <div className="rounded-3xl p-5 shadow-sm flex items-center gap-4" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
      <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#EAF3EC' }}>
        <Icon size={20} style={{ color: '#1B4332' }} />
      </div>
      <div className="min-w-0">
        <p className="text-xs" style={{ color: '#6B7280' }}>{label}</p>
        <p className="text-lg font-bold mt-0.5 truncate" style={{ color: '#1A1A1A' }}>{value}</p>
      </div>
    </div>
  );
}
