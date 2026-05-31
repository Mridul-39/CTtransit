import { useMemo, useState } from 'react';
import { Mail, Bell, CheckCircle2, AlertCircle, Search } from 'lucide-react';
import { useApp } from '../store/AppContext';

export function Subscribe() {
  const { routes } = useApp();
  const activeRoutes = useMemo(() => routes.filter(r => !r.deletedAt), [routes]);

  const [email, setEmail] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const filtered = useMemo(() => {
    if (!search) return activeRoutes;
    const s = search.toLowerCase();
    return activeRoutes.filter(r =>
      r.shortName.toLowerCase().includes(s) || r.longName.toLowerCase().includes(s)
    );
  }, [activeRoutes, search]);

  const toggle = (id: string) =>
    setSelected(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, routeIds: selected }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? 'Subscription failed.');
      setResult({ ok: true, message: `Subscribed! We'll email you when ${selected.length === 0 ? 'any alert' : selected.length === 1 ? 'your route has an alert' : `any of your ${selected.length} routes have alerts`}.` });
      setEmail('');
      setSelected([]);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      setResult({ ok: false, message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#F5F6F5' }}>
      {/* Header */}
      <header className="px-6 py-4" style={{ backgroundColor: '#1B4332', color: '#FFFFFF' }}>
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#FFFFFF' }}>
            <span className="font-bold text-sm" style={{ color: '#1B4332' }}>CT</span>
          </div>
          <span className="font-semibold text-base">CTtransit</span>
        </div>
      </header>

      {/* Hero */}
      <section className="px-6 py-10">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4" style={{ backgroundColor: '#EAF3EC' }}>
            <Bell size={26} style={{ color: '#1B4332' }} />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3" style={{ color: '#1A1A1A' }}>
            Get alerts where you are.
          </h1>
          <p className="text-base max-w-xl mx-auto" style={{ color: '#6B7280' }}>
            Subscribe by route and we'll email you the moment there's a delay, detour, or disruption — so you find out before you're standing at the stop.
          </p>
        </div>
      </section>

      {/* Form */}
      <section className="px-6 pb-12">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSubmit} className="rounded-3xl p-6 sm:p-8 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
            {/* Email */}
            <div className="mb-6">
              <label htmlFor="email" className="block text-sm font-semibold mb-2" style={{ color: '#1A1A1A' }}>
                Your email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: '#9CA3AF' }} />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-11 pr-4 py-3 rounded-2xl text-sm focus:outline-none"
                  style={{ border: '1px solid #E5E7EB', color: '#1A1A1A' }}
                />
              </div>
            </div>

            {/* Routes */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-semibold" style={{ color: '#1A1A1A' }}>
                  Pick your routes
                </label>
                <span className="text-xs" style={{ color: '#6B7280' }}>
                  {selected.length === 0 ? 'No routes — get every alert' : `${selected.length} selected`}
                </span>
              </div>

              <div className="relative mb-3">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#9CA3AF' }} />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search routes…"
                  className="w-full pl-9 pr-3 py-2 rounded-2xl text-sm focus:outline-none"
                  style={{ border: '1px solid #E5E7EB', color: '#1A1A1A' }}
                />
              </div>

              <div className="rounded-2xl max-h-72 overflow-y-auto" style={{ border: '1px solid #E5E7EB' }}>
                {filtered.length === 0 ? (
                  <p className="p-4 text-sm text-center" style={{ color: '#6B7280' }}>No routes match.</p>
                ) : (
                  filtered.map(r => (
                    <label key={r.id} className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-[#F9FAFB]" style={{ borderBottom: '1px solid #F3F4F6' }}>
                      <input type="checkbox" checked={selected.includes(r.id)} onChange={() => toggle(r.id)} />
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold flex-shrink-0" style={{ backgroundColor: r.bgColor, color: r.textColor }}>
                        {r.shortName}
                      </span>
                      <span className="text-sm truncate" style={{ color: '#1A1A1A' }}>{r.longName}</span>
                    </label>
                  ))
                )}
              </div>
              <p className="text-xs mt-2" style={{ color: '#6B7280' }}>
                Leave empty to receive every system-wide alert.
              </p>
            </div>

            {/* Result */}
            {result && (
              <div className="flex items-start gap-2 rounded-2xl p-3 mb-4"
                style={{ backgroundColor: result.ok ? '#EAF3EC' : '#FEF2F2', border: `1px solid ${result.ok ? '#BBF7D0' : '#FCA5A5'}` }}>
                {result.ok
                  ? <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5" style={{ color: '#166534' }} />
                  : <AlertCircle size={16} className="flex-shrink-0 mt-0.5" style={{ color: '#EF4444' }} />}
                <p className="text-sm" style={{ color: result.ok ? '#166534' : '#B91C1C' }}>{result.message}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
              style={{ backgroundColor: '#1B4332' }}
            >
              {submitting ? 'Subscribing…' : 'Subscribe to alerts'}
            </button>

            <p className="text-center text-xs mt-4" style={{ color: '#9CA3AF' }}>
              Free. Unsubscribe any time. We'll never share your email.
            </p>
          </form>
        </div>
      </section>

      <footer className="px-6 pb-8 text-center text-xs" style={{ color: '#9CA3AF' }}>
        Powered by Exemplifi Transit · © 2026 CTtransit
      </footer>
    </div>
  );
}
