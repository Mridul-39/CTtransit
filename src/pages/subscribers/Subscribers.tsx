import { useEffect, useMemo, useState } from 'react';
import { Users, Mail, Route } from 'lucide-react';
import { useApp } from '../../store/AppContext';

interface Subscriber {
  id: string;
  email: string;
  routeIds: string[];
  createdAt: string;
}

type Tab = 'by-email' | 'by-route';

export function Subscribers() {
  const { routes } = useApp();
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('by-email');

  const routeMap = useMemo(() => {
    const m = new Map(routes.filter(r => !r.deletedAt).map(r => [r.id, r]));
    return m;
  }, [routes]);

  useEffect(() => {
    fetch('/api/subscribers')
      .then(r => r.json())
      .then(d => setSubscribers(d.subscribers ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Group subscribers by route for the By Route tab.
  const byRoute = useMemo(() => {
    const map = new Map<string, { emails: string[]; count: number }>();

    for (const sub of subscribers) {
      if (sub.routeIds.length === 0) continue; // handled separately as "All Routes"
      for (const rid of sub.routeIds) {
        const entry = map.get(rid) ?? { emails: [], count: 0 };
        entry.emails.push(sub.email);
        entry.count++;
        map.set(rid, entry);
      }
    }

    return [...map.entries()]
      .map(([routeId, data]) => ({ routeId, ...data, route: routeMap.get(routeId) }))
      .sort((a, b) => b.count - a.count);
  }, [subscribers, routeMap]);

  const allRoutesSubscribers = useMemo(
    () => subscribers.filter(s => s.routeIds.length === 0),
    [subscribers],
  );

  function fmt(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#1A1A1A' }}>Subscribers</h1>
          <p className="text-sm mt-0.5" style={{ color: '#6B7280' }}>
            Email subscribers and their route preferences
          </p>
        </div>
        <span
          className="px-3 py-1.5 rounded-full text-sm font-semibold"
          style={{ backgroundColor: '#EAF3EC', color: '#1B4332' }}
        >
          {subscribers.length} total
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 p-1 rounded-xl w-fit" style={{ backgroundColor: '#F3F4F6' }}>
        {([
          { id: 'by-email', label: 'By Subscriber', icon: Mail },
          { id: 'by-route', label: 'By Route', icon: Route },
        ] as { id: Tab; label: string; icon: React.ElementType }[]).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            style={
              tab === id
                ? { backgroundColor: '#FFFFFF', color: '#1A1A1A', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }
                : { color: '#6B7280' }
            }
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* Card */}
      <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
        {loading ? (
          <div className="p-12 text-center text-sm" style={{ color: '#6B7280' }}>Loading…</div>
        ) : subscribers.length === 0 ? (
          <div className="p-12 text-center">
            <Users size={36} className="mx-auto mb-3" style={{ color: '#D1D5DB' }} />
            <p className="text-sm font-medium" style={{ color: '#6B7280' }}>No subscribers yet</p>
          </div>
        ) : tab === 'by-email' ? (
          <ByEmailTable subscribers={subscribers} routeMap={routeMap} fmt={fmt} />
        ) : (
          <ByRouteTable byRoute={byRoute} allRoutes={allRoutesSubscribers} fmt={fmt} />
        )}
      </div>
    </div>
  );
}

// ── By Email ────────────────────────────────────────────────────────────────

function ByEmailTable({
  subscribers,
  routeMap,
  fmt,
}: {
  subscribers: Subscriber[];
  routeMap: Map<string, { shortName: string; longName: string; bgColor: string; textColor: string }>;
  fmt: (iso: string) => string;
}) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr style={{ borderBottom: '1px solid #E5E7EB', backgroundColor: '#F9FAFB' }}>
          <th className="px-5 py-3 text-left font-semibold text-xs uppercase tracking-wide" style={{ color: '#6B7280' }}>Email</th>
          <th className="px-5 py-3 text-left font-semibold text-xs uppercase tracking-wide" style={{ color: '#6B7280' }}>Routes</th>
          <th className="px-5 py-3 text-left font-semibold text-xs uppercase tracking-wide" style={{ color: '#6B7280' }}>Subscribed</th>
        </tr>
      </thead>
      <tbody>
        {subscribers.map((s, i) => (
          <tr key={s.id} style={{ borderBottom: i < subscribers.length - 1 ? '1px solid #F3F4F6' : 'none' }}>
            <td className="px-5 py-3 font-medium" style={{ color: '#1A1A1A' }}>{s.email}</td>
            <td className="px-5 py-3">
              {s.routeIds.length === 0 ? (
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: '#EAF3EC', color: '#1B4332' }}>
                  All routes
                </span>
              ) : (
                <div className="flex flex-wrap gap-1">
                  {s.routeIds.map(rid => {
                    const r = routeMap.get(rid);
                    return r ? (
                      <span key={rid} className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ backgroundColor: r.bgColor, color: r.textColor }}>
                        {r.shortName}
                      </span>
                    ) : (
                      <span key={rid} className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: '#F3F4F6', color: '#6B7280' }}>
                        {rid}
                      </span>
                    );
                  })}
                </div>
              )}
            </td>
            <td className="px-5 py-3" style={{ color: '#6B7280' }}>{fmt(s.createdAt)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ── By Route ─────────────────────────────────────────────────────────────────

function ByRouteTable({
  byRoute,
  allRoutes,
  fmt,
}: {
  byRoute: { routeId: string; count: number; emails: string[]; route?: { shortName: string; longName: string; bgColor: string; textColor: string } }[];
  allRoutes: Subscriber[];
  fmt: (iso: string) => string;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const toggle = (id: string) => setExpanded(e => (e === id ? null : id));

  return (
    <table className="w-full text-sm">
      <thead>
        <tr style={{ borderBottom: '1px solid #E5E7EB', backgroundColor: '#F9FAFB' }}>
          <th className="px-5 py-3 text-left font-semibold text-xs uppercase tracking-wide" style={{ color: '#6B7280' }}>Route</th>
          <th className="px-5 py-3 text-left font-semibold text-xs uppercase tracking-wide" style={{ color: '#6B7280' }}>Subscribers</th>
          <th className="px-5 py-3 text-left font-semibold text-xs uppercase tracking-wide" style={{ color: '#6B7280' }}>Emails</th>
        </tr>
      </thead>
      <tbody>
        {/* All-routes row */}
        {allRoutes.length > 0 && (
          <>
            <tr
              className="cursor-pointer hover:bg-[#F9FAFB]"
              style={{ borderBottom: '1px solid #F3F4F6' }}
              onClick={() => toggle('__all__')}
            >
              <td className="px-5 py-3">
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#EAF3EC', color: '#1B4332' }}>
                  All Routes
                </span>
              </td>
              <td className="px-5 py-3 font-semibold" style={{ color: '#1A1A1A' }}>{allRoutes.length}</td>
              <td className="px-5 py-3" style={{ color: '#6B7280' }}>
                {expanded === '__all__' ? 'Hide ▲' : 'Show ▼'}
              </td>
            </tr>
            {expanded === '__all__' && (
              <tr style={{ borderBottom: '1px solid #F3F4F6', backgroundColor: '#F9FAFB' }}>
                <td colSpan={3} className="px-5 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    {allRoutes.map(s => (
                      <span key={s.id} className="px-2.5 py-1 rounded-full text-xs" style={{ backgroundColor: '#E5E7EB', color: '#374151' }}>
                        {s.email}
                        <span className="ml-1.5 opacity-50">{fmt(s.createdAt)}</span>
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            )}
          </>
        )}

        {/* Per-route rows */}
        {byRoute.flatMap(({ routeId, count, emails, route }, i) => {
          const mainRow = (
            <tr
              key={routeId}
              className="cursor-pointer hover:bg-[#F9FAFB]"
              style={{ borderBottom: '1px solid #F3F4F6' }}
              onClick={() => toggle(routeId)}
            >
              <td className="px-5 py-3">
                <div className="flex items-center gap-2">
                  {route ? (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: route.bgColor, color: route.textColor }}>
                      {route.shortName}
                    </span>
                  ) : null}
                  <span style={{ color: '#1A1A1A' }}>{route?.longName ?? routeId}</span>
                </div>
              </td>
              <td className="px-5 py-3 font-semibold" style={{ color: '#1A1A1A' }}>{count}</td>
              <td className="px-5 py-3" style={{ color: '#6B7280' }}>
                {expanded === routeId ? 'Hide ▲' : 'Show ▼'}
              </td>
            </tr>
          );

          if (expanded !== routeId) return [mainRow];

          return [
            mainRow,
            <tr key={`${routeId}-exp`} style={{ borderBottom: i < byRoute.length - 1 ? '1px solid #F3F4F6' : 'none', backgroundColor: '#F9FAFB' }}>
              <td colSpan={3} className="px-5 py-3">
                <div className="flex flex-wrap gap-1.5">
                  {emails.map(email => (
                    <span key={email} className="px-2.5 py-1 rounded-full text-xs" style={{ backgroundColor: '#E5E7EB', color: '#374151' }}>
                      {email}
                    </span>
                  ))}
                </div>
              </td>
            </tr>,
          ];
        })}
      </tbody>
    </table>
  );
}
