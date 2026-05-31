import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Resend } from 'resend';
import { store } from './_store.js';

interface PublishBody {
  alertId: string;
  title: string;
  description: string;
  severity: string;
  affectedRouteIds: string[];
  affectedRouteNames?: string[];
  shortMessage?: string;
  channels: { id: string; type: string; enabled: boolean }[];
}

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
const FROM_NAME = process.env.RESEND_FROM_NAME || 'CTtransit Alerts';

function buildHtml(b: PublishBody): string {
  const routes = (b.affectedRouteNames && b.affectedRouteNames.length)
    ? b.affectedRouteNames.join(', ')
    : 'System-wide';
  const sev = b.severity.toLowerCase();
  const sevColor = sev === 'severe' ? '#DC2626' : sev === 'warning' ? '#D97706' : '#1E3A5F';

  return `<!doctype html>
<html><body style="margin:0;padding:0;background:#F5F6F5;font-family:Inter,Arial,sans-serif;color:#1A1A1A;">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px;">
    <div style="background:#FFFFFF;border:1px solid #E5E7EB;border-radius:16px;overflow:hidden;">
      <div style="background:#1B4332;color:#FFFFFF;padding:16px 24px;font-weight:600;">CTtransit Service Alert</div>
      <div style="padding:24px;">
        <span style="display:inline-block;background:${sevColor};color:#FFFFFF;font-size:11px;font-weight:700;letter-spacing:0.5px;padding:4px 10px;border-radius:999px;text-transform:uppercase;">${b.severity}</span>
        <h1 style="margin:14px 0 8px;font-size:20px;color:#1A1A1A;">${escape(b.title)}</h1>
        <p style="margin:0 0 16px;color:#6B7280;font-size:14px;"><strong>Affected:</strong> ${escape(routes)}</p>
        <div style="font-size:14px;line-height:1.55;color:#1A1A1A;">${b.description || ''}</div>
        ${b.shortMessage ? `<p style="margin-top:16px;padding:12px;background:#EAF3EC;border-radius:8px;font-size:13px;color:#166534;"><strong>Summary:</strong> ${escape(b.shortMessage)}</p>` : ''}
      </div>
      <div style="padding:14px 24px;border-top:1px solid #E5E7EB;font-size:12px;color:#9CA3AF;">
        You're receiving this because you subscribed to alerts at cttransit.com.
      </div>
    </div>
    <p style="text-align:center;color:#9CA3AF;font-size:11px;margin-top:18px;">Powered by Exemplifi Transit</p>
  </div>
</body></html>`;
}

function escape(s: string): string {
  return s.replace(/[&<>"']/g, c =>
    c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;'
  );
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = req.body as PublishBody;
  if (!body?.alertId || !body?.title) {
    return res.status(400).json({ error: 'alertId and title are required.' });
  }

  const now = new Date().toISOString();
  const deliveries: ReturnType<typeof store.recordDelivery>[] = [];

  // Website + GTFS-RT are always "instant" — recorded immediately.
  for (const ch of body.channels) {
    if (!ch.enabled) continue;
    if (ch.type === 'website') {
      deliveries.push(store.recordDelivery({ alertId: body.alertId, channelId: ch.id, status: 'sent', sentAt: now }));
    }
    if (ch.type === 'gtfs_rt') {
      deliveries.push(store.recordDelivery({
        alertId: body.alertId, channelId: ch.id, status: 'sent', sentAt: now, reach: 1_200_000,
      }));
    }
  }

  // Email channel — actually send via Resend if configured.
  const emailChannel = body.channels.find(c => c.type === 'email_sms' && c.enabled);
  if (emailChannel) {
    const recipients = store.subscribersForRoutes(body.affectedRouteIds);
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      console.warn('[publish] RESEND_API_KEY not set — skipping real send. Recording delivery as failed.');
      deliveries.push(store.recordDelivery({
        alertId: body.alertId, channelId: emailChannel.id, status: 'failed', sentAt: now,
        reach: recipients.length, error: 'RESEND_API_KEY not configured',
      }));
    } else if (recipients.length === 0) {
      // No subscribers yet — record as sent with reach 0 instead of failing.
      deliveries.push(store.recordDelivery({
        alertId: body.alertId, channelId: emailChannel.id, status: 'sent', sentAt: now, reach: 0,
      }));
    } else {
      try {
        const resend = new Resend(apiKey);
        const html = buildHtml(body);
        const subject = body.shortMessage?.trim() || `[CTtransit] ${body.title}`;

        // Send in a single batch call (Resend supports up to 100 to: addresses per request,
        // but for clean per-recipient deliverability we fire individually here. For real
        // production scale this should be a queue + chunked batches.)
        let sent = 0;
        let failed = 0;
        for (const r of recipients) {
          const result = await resend.emails.send({
            from: `${FROM_NAME} <${FROM_EMAIL}>`,
            to: r.email,
            subject,
            html,
          });
          if ((result as { error?: unknown }).error) failed++;
          else sent++;
        }

        deliveries.push(store.recordDelivery({
          alertId: body.alertId,
          channelId: emailChannel.id,
          status: failed === 0 ? 'sent' : sent === 0 ? 'failed' : 'sent',
          sentAt: now,
          reach: sent,
          error: failed > 0 ? `${failed} message(s) failed to send` : undefined,
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        deliveries.push(store.recordDelivery({
          alertId: body.alertId, channelId: emailChannel.id, status: 'failed', sentAt: now,
          reach: recipients.length, error: message,
        }));
      }
    }
  }

  return res.status(200).json({ ok: true, deliveries });
}
