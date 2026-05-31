import type { VercelRequest, VercelResponse } from '@vercel/node';

// ============================================================================
// GTFS-Realtime ServiceAlert feed.
//
// In production this would read live alerts from the database. Since the
// frontend AppContext is in-process and unreachable from a serverless
// function, this endpoint accepts the active alert list via POST for demo
// purposes, OR returns a representative sample on GET so the URL "works"
// when transit apps poll it.
//
// Once Supabase (or any real DB) is wired, swap the sample for a query.
//
// Output shape mirrors GTFS-Realtime FeedMessage:
//   https://gtfs.org/realtime/reference/#message-servicealert
// JSON encoding is used (instead of Protobuf) for human-readable demos.
// ============================================================================

interface IncomingAlert {
  id: string;
  title: string;
  description: string;
  cause: string;
  effect: string;
  severityLevel: string;
  affectedRouteIds: string[];
  startDate?: string;
  startTime?: string;
  endDate?: string;
  endTime?: string;
  status: string;
}

const SAMPLE: IncomingAlert[] = [
  {
    id: 'sample-1',
    title: 'Service delays due to severe weather on Route 101',
    description: 'Heavy snow causing 20–30 min delays system-wide.',
    cause: 'WEATHER',
    effect: 'SIGNIFICANT_DELAYS',
    severityLevel: 'Warning',
    affectedRouteIds: ['r1'],
    startDate: '2026-03-11',
    startTime: '07:00',
    status: 'active',
  },
];

function toFeedEntity(a: IncomingAlert) {
  const start = a.startDate
    ? Math.floor(new Date(`${a.startDate}T${a.startTime || '00:00'}:00`).getTime() / 1000)
    : undefined;
  const end = a.endDate
    ? Math.floor(new Date(`${a.endDate}T${a.endTime || '23:59'}:59`).getTime() / 1000)
    : undefined;

  return {
    id: a.id,
    alert: {
      active_period: [{ start, end }],
      informed_entity: a.affectedRouteIds.length === 0
        ? [{ agency_id: 'CT_TRANSIT' }]
        : a.affectedRouteIds.map(route_id => ({ route_id })),
      cause: a.cause,
      effect: a.effect,
      header_text: { translation: [{ text: a.title, language: 'en' }] },
      description_text: { translation: [{ text: a.description.replace(/<[^>]+>/g, ''), language: 'en' }] },
      severity_level: a.severityLevel?.toUpperCase() || 'UNKNOWN_SEVERITY',
    },
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();

  let alerts: IncomingAlert[] = SAMPLE;
  if (req.method === 'POST') {
    const body = req.body as { alerts?: IncomingAlert[] };
    if (Array.isArray(body?.alerts)) alerts = body.alerts;
  }

  // Filter to alerts that are currently active.
  const nowSec = Math.floor(Date.now() / 1000);
  const active = alerts.filter(a => {
    if (a.status === 'expired') return false;
    if (a.endDate) {
      const end = Math.floor(new Date(`${a.endDate}T${a.endTime || '23:59'}:59`).getTime() / 1000);
      if (end < nowSec) return false;
    }
    return true;
  });

  const feed = {
    header: {
      gtfs_realtime_version: '2.0',
      incrementality: 'FULL_DATASET',
      timestamp: nowSec,
    },
    entity: active.map(toFeedEntity),
  };

  res.status(200).json(feed);
}
