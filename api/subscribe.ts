import type { VercelRequest, VercelResponse } from '@vercel/node';
import { store } from './_store.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // CORS — the public /subscribe page hits this from the browser. Same origin in
  // production, but vercel dev sometimes proxies on a different port locally.
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = req.body as { email?: string; routeIds?: string[] };
  const email = body?.email?.trim();
  const routeIds = Array.isArray(body?.routeIds) ? body.routeIds : [];

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'A valid email is required.' });
  }

  const subscriber = store.addSubscriber(email, routeIds);
  return res.status(200).json({
    ok: true,
    subscriber,
    total: store.listSubscribers().length,
  });
}
