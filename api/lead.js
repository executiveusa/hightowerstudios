import { randomUUID } from 'node:crypto';
import { put } from '@vercel/blob';

const LIMITS = { name: 80, biz: 100, reach: 120, msg: 1200, notes: 2500 };

/** Checks one submission. Returns { lead }, { spam: true } or { error }. */
export function check(body) {
  if (!body || typeof body !== 'object') return { error: 'Bad request' };
  if (body.site2) return { spam: true };
  const lead = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    lead[key] = typeof body[key] === 'string' ? body[key].trim().slice(0, max) : '';
  }
  if (!lead.name) return { error: 'Name is required' };
  if (!/@|\d{3}/.test(lead.reach)) return { error: 'Phone or email is required' };
  return { lead };
}

const saveToBlob = (path, text) => put(path, text, { access: 'private', contentType: 'application/json' });

export async function handle(request, save = saveToBlob, notify = tell) {
  const raw = await request.text();
  if (raw.length > 8000) return Response.json({ error: 'Too long' }, { status: 413 });
  let body;
  try { body = JSON.parse(raw); } catch { return Response.json({ error: 'Bad request' }, { status: 400 }); }
  const { lead, spam, error } = check(body);
  if (spam) return Response.json({ ok: true });
  if (error) return Response.json({ error }, { status: 400 });
  const at = new Date().toISOString();
  try {
    await save(`leads/${at.slice(0, 10)}/${at.slice(11, 19).replaceAll(':', '')}-${randomUUID()}.json`, JSON.stringify({ at, ...lead }, null, 2));
  } catch (e) {
    console.error('Lead not saved:', e?.name); // never log the lead itself
    return Response.json({ error: 'Not saved' }, { status: 503 });
  }
  try { await notify({ at, ...lead }); } catch (e) { console.error('Lead saved, notice failed:', e?.name); }
  return Response.json({ ok: true });
}

/** Optional: LEAD_WEBHOOK_URL gets a copy, for example to text or email Berta. */
async function tell(lead) {
  const url = process.env.LEAD_WEBHOOK_URL;
  if (!url) return;
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(lead), signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error('webhook');
}

export const POST = request => handle(request);
