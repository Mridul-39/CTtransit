import { useMemo, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Radio } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { EnumSelect } from '../../components/EnumSelect';
import { RichTextEditor } from '../../components/RichTextEditor';
import { ChannelToggleRow } from '../../components/channels/ChannelToggleRow';
import { ReachEstimate } from '../../components/channels/ReachEstimate';
import { CharCounter } from '../../components/channels/CharCounter';
import { SEVERITY_LEVELS, CAUSES, EFFECTS } from '../../data/enums';
import type { Alert, AlertChannelSelection } from '../../data/types';

const SMS_MAX = 160;

interface Props { mode: 'create' | 'edit' }

export function AlertForm({ mode }: Props) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { alerts, alertTypes, templates, routes, channels, createAlert, updateAlert, recordDeliveries } = useApp();

  const existing = mode === 'edit' ? alerts.find(a => a.id === id) : undefined;

  const [templateId, setTemplateId] = useState('');
  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [severity, setSeverity] = useState<string>(existing?.severityLevel ?? '');
  const [alertTypeId, setAlertTypeId] = useState(existing?.alertTypeId ?? '');
  const [cause, setCause] = useState<string>(existing?.cause ?? '');
  const [effect, setEffect] = useState<string>(existing?.effect ?? '');
  const [affectedRouteIds, setAffectedRouteIds] = useState<string[]>(existing?.affectedRouteIds ?? []);
  const [startDate, setStartDate] = useState(existing?.startDate ?? '');
  const [startTime, setStartTime] = useState(existing?.startTime ?? '');
  const [endDate, setEndDate] = useState(existing?.endDate ?? '');
  const [endTime, setEndTime] = useState(existing?.endTime ?? '');

  // Channel selections — default ON for enabled channels (Website is locked ON regardless).
  const [channelSelections, setChannelSelections] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    channels.forEach(ch => {
      const persisted = existing?.channels?.find(s => s.channelId === ch.id);
      initial[ch.id] = persisted ? persisted.enabled : ch.enabled && ch.status !== 'coming_soon';
    });
    return initial;
  });
  const [shortMessage, setShortMessage] = useState(existing?.shortMessage ?? '');
  const [publishing, setPublishing] = useState(false);

  const toggleChannel = (chId: string, next: boolean) =>
    setChannelSelections(p => ({ ...p, [chId]: next }));

  const estimatedReach = useMemo(() => {
    return channels.reduce((sum, ch) => {
      if (!channelSelections[ch.id]) return sum;
      if (ch.status === 'coming_soon') return sum;
      return sum + ch.reach;
    }, 0);
  }, [channels, channelSelections]);

  const emailChannelEnabled = useMemo(() => {
    const ch = channels.find(c => c.type === 'email_sms');
    return !!ch && channelSelections[ch.id];
  }, [channels, channelSelections]);

  const applyTemplate = (tid: string) => {
    setTemplateId(tid);
    if (!tid) return;
    const tpl = templates.find(t => t.id === tid);
    if (!tpl) return;
    setTitle(tpl.alertTitle);
    setDescription(tpl.description);
    setSeverity(tpl.severityLevel);
    if (tpl.alertTypeId) setAlertTypeId(tpl.alertTypeId);
    setCause(tpl.cause);
    setEffect(tpl.effect);
  };

  const toggleRoute = (rid: string) =>
    setAffectedRouteIds(p => p.includes(rid) ? p.filter(x => x !== rid) : [...p, rid]);

  const deriveStatus = (sd: string, st: string, ed?: string, et?: string): Alert['status'] => {
    const now = new Date();
    const start = new Date(`${sd}T${st || '00:00'}`);
    if (start > now) return 'scheduled';
    if (ed) {
      const end = new Date(`${ed}T${et || '23:59'}`);
      if (end < now) return 'expired';
    }
    return 'active';
  };

  const buildSelections = (): AlertChannelSelection[] =>
    channels.map(ch => ({
      channelId: ch.id,
      enabled: ch.type === 'website' ? true : !!channelSelections[ch.id],
      ...(ch.type === 'email_sms' && shortMessage ? { overrideMessage: shortMessage } : {}),
    }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selections = buildSelections();
    const data = {
      title, description,
      severityLevel: severity as Alert['severityLevel'],
      alertTypeId, cause: cause as Alert['cause'], effect: effect as Alert['effect'],
      affectedRouteIds, systemWide: affectedRouteIds.length === 0,
      startDate, startTime, endDate: endDate || undefined, endTime: endTime || undefined,
      status: deriveStatus(startDate, startTime, endDate || undefined, endTime || undefined),
      channels: selections,
      shortMessage: shortMessage || undefined,
    };

    setPublishing(true);
    let alertId = id;
    if (mode === 'create') {
      const created = createAlert(data);
      alertId = created.id;
    } else if (id) {
      updateAlert(id, data);
    }

    // Fire-and-forget call to /api/publish so emails go out + deliveries are recorded.
    // Errors are swallowed in the UI — the function is non-blocking; check the network tab
    // or Delivery Status page for the outcome.
    try {
      const affectedRouteNames = routes
        .filter(r => affectedRouteIds.includes(r.id))
        .map(r => r.shortName);
      const channelPayload = channels
        .filter(c => selections.find(s => s.channelId === c.id && s.enabled))
        .map(c => ({ id: c.id, type: c.type, enabled: true }));

      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alertId,
          title, description, severity,
          affectedRouteIds, affectedRouteNames,
          shortMessage: shortMessage || undefined,
          channels: channelPayload,
        }),
      });
      if (res.ok) {
        const result = await res.json();
        if (alertId && Array.isArray(result.deliveries)) {
          // Mirror the delivery rows into client state so the Delivery Status page
          // shows the new entries immediately without a refetch.
          recordDeliveries(result.deliveries.map((d: { channelId: string; status: 'pending' | 'sent' | 'failed'; sentAt?: string; reach?: number; error?: string }) => ({
            alertId,
            channelId: d.channelId,
            status: d.status,
            sentAt: d.sentAt,
            reach: d.reach,
            error: d.error,
          })));
        }
      }
    } catch (err) {
      console.warn('[publish] /api/publish call failed — running without backend?', err);
    } finally {
      setPublishing(false);
      navigate('/alerts');
    }
  };

  const activeTypes = alertTypes.filter(t => !t.deletedAt);
  const activeTemplates = templates.filter(t => !t.deletedAt && t.active);
  const activeRoutes = routes.filter(r => !r.deletedAt);

  const inputCls = 'w-full px-3 py-2 rounded-lg text-sm focus:outline-none';
  const inputStyle = { border: '1px solid #E5E7EB', color: '#1A1A1A', backgroundColor: '#FFFFFF' };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <Link to="/alerts" className="inline-flex items-center gap-1.5 text-sm mb-4 hover:underline" style={{ color: '#1B4332' }}>
        <ArrowLeft size={14} /> Back
      </Link>
      <PageHeader title={mode === 'create' ? 'Create New Alert' : 'Edit Alert'} />

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-3xl p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <div className="grid grid-cols-12 gap-5">
            <div className="col-span-12 lg:col-span-7">
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Use Template</label>
              <select value={templateId} onChange={e => applyTemplate(e.target.value)} className={inputCls} style={inputStyle}>
                <option value="">None – Start from scratch</option>
                {activeTemplates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <p className="text-sm mt-2" style={{ color: '#6B7280' }}>Select a template to pre-fill alert details</p>
            </div>

            <div className="col-span-12 lg:col-span-5">
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Alert Title <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <input type="text" required value={title} onChange={e => setTitle(e.target.value)}
                placeholder="e.g., Route 60 delays due to traffic incident"
                className={inputCls} style={inputStyle} />
            </div>

            <div className="col-span-12">
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Description <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <RichTextEditor content={description} onChange={setDescription}
                placeholder="Provide detailed information about the service alert…" />
            </div>
          </div>
        </section>

        <section className="rounded-3xl p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Severity Level <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <EnumSelect value={severity} onChange={setSeverity} options={SEVERITY_LEVELS}
                placeholder="-- Select Severity Level --" required />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Alert Type <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <select required value={alertTypeId} onChange={e => setAlertTypeId(e.target.value)} className={inputCls} style={{ ...inputStyle, color: alertTypeId ? '#1A1A1A' : '#6B7280' }}>
                <option value="">-- Select Alert Type --</option>
                {activeTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Cause <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <EnumSelect value={cause} onChange={setCause} options={CAUSES} placeholder="-- Select Cause --" required />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>
                Effect <span style={{ color: '#EF4444' }}>*</span>
              </label>
              <EnumSelect value={effect} onChange={setEffect} options={EFFECTS} placeholder="-- Select Effect --" required />
            </div>
          </div>
        </section>

        <section className="rounded-3xl p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <h2 className="font-semibold mb-1" style={{ color: '#1A1A1A' }}>Affected Services</h2>
          <p className="text-sm mb-4" style={{ color: '#6B7280' }}>Select routes or areas affected by this alert. Leave empty to affect all services.</p>
          <div className="rounded-2xl p-3" style={{ border: '1px solid #E5E7EB', backgroundColor: '#FAFBFC' }}>
            <div className="text-sm text-[#6B7280] mb-3">Select Routes</div>
            <div className="rounded-xl bg-white border border-[#E5E7EB] min-h-[72px] p-3">
              {activeRoutes.length === 0 ? (
                <p className="text-sm text-[#6B7280]">No routes available.</p>
              ) : (
                <div className="grid gap-2 max-h-64 overflow-y-auto">
                  {activeRoutes.map(r => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => toggleRoute(r.id)}
                      className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition ${affectedRouteIds.includes(r.id) ? 'bg-[#EAF3EC] border border-[#D1E7D7]' : 'bg-white border border-transparent hover:border-[#E5E7EB]'}`}
                      style={{ color: '#1A1A1A' }}
                    >
                      <span className="flex items-center gap-3">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: r.bgColor, color: r.textColor }}>{r.routeId}</span>
                        <span className="text-sm">{r.shortName} – {r.longName}</span>
                      </span>
                      <span className="text-xs text-[#6B7280]">{affectedRouteIds.includes(r.id) ? 'Selected' : 'Select'}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-3xl p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <h2 className="font-semibold mb-1" style={{ color: '#1A1A1A' }}>Active Period</h2>
          <p className="text-sm mb-4" style={{ color: '#6B7280' }}>Define when this alert should be active. Leave empty for immediate and ongoing alert.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Start Date *</label>
              <input type="date" required value={startDate} onChange={e => setStartDate(e.target.value)} className={inputCls} style={inputStyle} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>Start Time *</label>
              <input type="time" required value={startTime} onChange={e => setStartTime(e.target.value)} className={inputCls} style={inputStyle} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>End Date</label>
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className={inputCls} style={inputStyle} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#1A1A1A' }}>End Time</label>
              <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className={inputCls} style={inputStyle} />
            </div>
          </div>
        </section>

        <section className="rounded-3xl p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#EAF3EC', color: '#1B4332' }}>
              <Radio size={16} />
            </div>
            <h2 className="font-semibold" style={{ color: '#1A1A1A' }}>Publish to Channels</h2>
          </div>
          <p className="text-sm mb-4 ml-12" style={{ color: '#6B7280' }}>
            Choose where this alert is broadcast. The website is always included.
          </p>

          <div className="space-y-2.5">
            {channels.map(ch => (
              <div key={ch.id}>
                <ChannelToggleRow
                  channel={ch}
                  enabled={ch.type === 'website' ? true : !!channelSelections[ch.id]}
                  onToggle={next => toggleChannel(ch.id, next)}
                />
                {ch.type === 'email_sms' && emailChannelEnabled && (
                  <div className="mt-2 ml-14 mr-2">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-medium" style={{ color: '#1A1A1A' }}>
                        SMS message <span style={{ color: '#9CA3AF' }}>(optional, 160 chars)</span>
                      </label>
                      <CharCounter value={shortMessage} max={SMS_MAX} />
                    </div>
                    <input
                      type="text"
                      maxLength={SMS_MAX}
                      value={shortMessage}
                      onChange={e => setShortMessage(e.target.value)}
                      placeholder="Defaults to the alert title if left empty."
                      className="w-full px-3 py-2 rounded-xl text-sm focus:outline-none"
                      style={inputStyle}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-end">
            <ReachEstimate total={estimatedReach} />
          </div>
        </section>

        <div className="flex flex-col sm:flex-row gap-3 justify-end pb-4">
          <Link to="/alerts" className="px-5 py-2 rounded-lg text-sm font-medium transition-colors" style={{ border: '1px solid #E5E7EB', color: '#1A1A1A', backgroundColor: '#FFFFFF' }}>
            Cancel
          </Link>
          <button type="submit" disabled={publishing} className="flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-sm font-medium text-white hover:opacity-90 disabled:opacity-60" style={{ backgroundColor: '#1B4332' }}>
            <Plus size={15} /> {publishing ? 'Publishing…' : mode === 'create' ? 'Create & Publish Alert' : 'Update & Republish'}
          </button>
        </div>
      </form>
    </div>
  );
}
