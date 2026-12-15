// ZYBUX Cycle sync server — Cloudflare Worker + KV. Version 1.0.0
// Stores ONLY encrypted data. The server never sees the family secret or readable health data.
// Binding needed: KV namespace named CYCLE_KV.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,PUT,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,X-Auth',
  'Access-Control-Max-Age': '86400',
};
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
const sha = async (t) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
const okId = (id) => typeof id === 'string' && /^[a-z0-9]{10,40}$/.test(id);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (url.pathname === '/' || url.pathname === '/health') return json({ ok: true, service: 'zybux-cycle-sync', version: '1.0.0' });
    try {
      if (url.pathname === '/api/create' && req.method === 'POST') {
        const { id, auth } = await req.json();
        if (!okId(id) || typeof auth !== 'string' || auth.length < 32) return json({ error: 'bad request' }, 400);
        if (await env.CYCLE_KV.get('fam:' + id)) return json({ error: 'exists' }, 409);
        await env.CYCLE_KV.put('fam:' + id, JSON.stringify({ auth: await sha(auth), rev: 0, data: '' }));
        return json({ ok: true });
      }
      if (url.pathname === '/api/data') {
        const id = req.method === 'GET' ? url.searchParams.get('id') : null;
        let body = null;
        if (req.method === 'PUT') body = await req.json();
        const fid = id || (body && body.id);
        if (!okId(fid)) return json({ error: 'bad request' }, 400);
        const raw = await env.CYCLE_KV.get('fam:' + fid);
        if (!raw) return json({ error: 'not found' }, 404);
        const rec = JSON.parse(raw);
        const a = req.headers.get('X-Auth') || '';
        if ((await sha(a)) !== rec.auth) return json({ error: 'unauthorised' }, 401);
        if (req.method === 'GET') return json({ rev: rec.rev, data: rec.data });
        if (req.method === 'PUT') {
          if (typeof body.data !== 'string' || body.data.length > 20000000) return json({ error: 'bad data' }, 400);
          if (body.rev !== rec.rev) return json({ error: 'conflict', rev: rec.rev }, 409);
          rec.rev += 1; rec.data = body.data;
          await env.CYCLE_KV.put('fam:' + fid, JSON.stringify(rec));
          return json({ ok: true, rev: rec.rev });
        }
      }
      return json({ error: 'not found' }, 404);
    } catch (e) {
      return json({ error: 'server error' }, 500);
    }
  },
};
