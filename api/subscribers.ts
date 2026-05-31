import type { VercelRequest, VercelResponse } from '@vercel/node';
import { store } from './_store.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const subscribers = store.listSubscribers();
    return res.status(200).json({ subscribers, total: subscribers.length });
  } catch (err) {
    console.error('[subscribers]', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
