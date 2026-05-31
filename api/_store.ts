// ============================================================================
// Shared in-memory store for Vercel serverless functions.
//
// ⚠️  WARNING: Vercel Functions run in isolated short-lived instances.
//     This Map IS NOT a reliable database — it will reset between cold starts
//     and parallel invocations will not see each other's writes.
//
//     Acceptable for:  clicking around in `vercel dev` locally; quick demos.
//     NOT acceptable for: anything a stakeholder will touch overnight.
//
//     For a reliable live demo: swap the Map calls below for Supabase queries.
//     A migration recipe is provided at the bottom of this file.
// ============================================================================

export interface Subscriber {
  id: string;
  email: string;
  routeIds: string[];   // [] means "all routes"
  createdAt: string;
}

export interface DeliveryRecord {
  id: string;
  alertId: string;
  channelId: string;
  status: 'pending' | 'sent' | 'failed';
  sentAt?: string;
  reach?: number;
  error?: string;
}

// Module-scope state — survives within a single function instance lifetime.
const subscribers = new Map<string, Subscriber>();
const deliveries = new Map<string, DeliveryRecord>();

// Demo seed data — gives the subscribers page realistic content from the start.
const _seeds: Subscriber[] = [
  { id: 'seed1', email: 'john.doe@gmail.com',           routeIds: ['r15', 'r16'],       createdAt: '2026-02-10T08:23:00Z' },
  { id: 'seed2', email: 'sarah.m@hotmail.com',          routeIds: [],                   createdAt: '2026-02-15T14:05:00Z' },
  { id: 'seed3', email: 'transit.fan@yahoo.com',        routeIds: ['r1', 'r13'],        createdAt: '2026-02-20T09:47:00Z' },
  { id: 'seed4', email: 'commuter99@gmail.com',         routeIds: ['r14', 'r17'],       createdAt: '2026-03-01T07:30:00Z' },
  { id: 'seed5', email: 'alex.transit@outlook.com',     routeIds: ['r15'],              createdAt: '2026-03-05T16:12:00Z' },
  { id: 'seed6', email: 'daily.rider@gmail.com',        routeIds: ['r13', 'r15', 'r16'], createdAt: '2026-03-12T11:00:00Z' },
  { id: 'seed7', email: 'hartford.commuter@gmail.com',  routeIds: [],                   createdAt: '2026-03-20T08:55:00Z' },
];
for (const s of _seeds) subscribers.set(s.id, s);

function genId() {
  return Math.random().toString(36).slice(2, 12);
}

export const store = {
  // --- subscribers --------------------------------------------------------
  addSubscriber(email: string, routeIds: string[]): Subscriber {
    const existing = [...subscribers.values()].find(s => s.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      const merged = { ...existing, routeIds: Array.from(new Set([...existing.routeIds, ...routeIds])) };
      subscribers.set(existing.id, merged);
      return merged;
    }
    const sub: Subscriber = { id: genId(), email, routeIds, createdAt: new Date().toISOString() };
    subscribers.set(sub.id, sub);
    return sub;
  },

  listSubscribers(): Subscriber[] {
    return [...subscribers.values()];
  },

  subscribersForRoutes(affectedRouteIds: string[]): Subscriber[] {
    // If alert has no routes -> system-wide -> send to every subscriber.
    if (affectedRouteIds.length === 0) return [...subscribers.values()];
    return [...subscribers.values()].filter(s =>
      s.routeIds.length === 0 || s.routeIds.some(r => affectedRouteIds.includes(r))
    );
  },

  // --- deliveries ---------------------------------------------------------
  recordDelivery(d: Omit<DeliveryRecord, 'id'>): DeliveryRecord {
    const rec: DeliveryRecord = { ...d, id: genId() };
    deliveries.set(rec.id, rec);
    return rec;
  },

  listDeliveries(alertId?: string): DeliveryRecord[] {
    const all = [...deliveries.values()];
    return alertId ? all.filter(d => d.alertId === alertId) : all;
  },
};

// ============================================================================
// 🔁  Supabase migration recipe (recommended for a real demo)
//
// 1.  Sign up free at https://supabase.com → New Project.
// 2.  In SQL editor run:
//       create table subscribers (
//         id          text primary key,
//         email       text not null unique,
//         route_ids   text[] default '{}',
//         created_at  timestamptz default now()
//       );
//       create table deliveries (
//         id          text primary key,
//         alert_id    text not null,
//         channel_id  text not null,
//         status      text not null,
//         sent_at     timestamptz,
//         reach       int,
//         error       text
//       );
// 3.  Project Settings → API → copy the URL + anon key.
// 4.  npm install @supabase/supabase-js
// 5.  Add to .env.local:
//       SUPABASE_URL=...
//       SUPABASE_SERVICE_ROLE_KEY=...   (use service role on the server only)
// 6.  Replace the Map methods above with thin Supabase wrappers:
//
//       import { createClient } from '@supabase/supabase-js';
//       const supa = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
//       export const store = {
//         async addSubscriber(email, routeIds) {
//           const { data } = await supa.from('subscribers').upsert({ email, route_ids: routeIds }).select().single();
//           return data;
//         },
//         async subscribersForRoutes(affected) {
//           const { data } = await supa.from('subscribers').select('*');
//           return affected.length === 0 ? data : data.filter(s => s.route_ids.length === 0 || s.route_ids.some(r => affected.includes(r)));
//         },
//         // ...etc
//       };
//
//    Callers will need `await` added since the methods become async.
// ============================================================================
