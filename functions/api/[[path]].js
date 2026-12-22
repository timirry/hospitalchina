// API routes for Cloudflare Pages — ported from server.js handleAPI().
// Read operations work fully. Write operations (admin CRUD / review posting)
// are disabled because Workers have no writable filesystem; the public site
// is read-only. They return a clear 405 instead of a silent failure.
import { readJSON } from '../_lib/data.js';
import { handleChat, aiStatus } from '../_lib/ai.js';
import {
  validateInquiry, ensureSchema, hashIp, isRateLimited,
  saveInquiry, sendInquiryNotification
} from '../_lib/inquiries.js';

const ADMIN_TOKEN = 'chinahospital-admin-2026';

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    }
  });
}

function isAdmin(request) {
  return request.headers.get('Authorization') === 'Bearer ' + ADMIN_TOKEN;
}

function filterList(list, q) {
  let out = list;
  if (q.status) out = out.filter(x => x.status === q.status);
  if (q.city) out = out.filter(x => (x.city || '').toLowerCase().includes(q.city.toLowerCase()));
  if (q.type) out = out.filter(x => x.type === q.type);
  if (q.specialty) out = out.filter(x => JSON.stringify(x.specialties || x.specialty || '').toLowerCase().includes(q.specialty.toLowerCase()));
  if (q.keyword) {
    const k = q.keyword.toLowerCase();
    out = out.filter(x => JSON.stringify(x).toLowerCase().includes(k));
  }
  return out;
}

export async function onRequest(context) {
  const { request, env, params } = context;
  const url = new URL(request.url);
  const pathname = url.pathname;
  const method = request.method;

  if (method === 'OPTIONS') return json({}, 204);
  if (method !== 'GET' && method !== 'POST' && method !== 'PUT' && method !== 'DELETE') return json({ error: 'Method not allowed' }, 405);

  const parts = pathname.split('/').filter(Boolean); // ['api','hospitals','id']
  const resource = parts[1];
  const id = parts[2];
  const query = Object.fromEntries(url.searchParams.entries());
  const resources = ['hospitals', 'departments', 'doctors', 'reviews', 'faqs', 'news', 'specialty-rankings'];

  if (resource === 'auth' && pathname === '/api/auth/login' && method === 'POST') {
    let body = {};
    try { body = await request.json(); } catch (e) { /* empty */ }
    if (body.username === 'admin' && body.password === 'admin123') return json({ token: ADMIN_TOKEN, username: 'admin' });
    return json({ error: 'Invalid credentials' }, 401);
  }

  if (resource === 'chat' && pathname === '/api/chat' && method === 'POST') {
    let body = {};
    try { body = await request.json(); } catch (e) { /* empty */ }
    const result = await handleChat(body, env);
    return json(result.data, result.status);
  }

  if (resource === 'ai' && pathname === '/api/ai/status') return json(aiStatus(env));

  if (resource === 'stats' && pathname === '/api/stats') {
    return json({
      hospitals: readJSON('hospitals').filter(h => h.status === 'published').length,
      departments: readJSON('departments').filter(d => d.status === 'published').length,
      doctors: readJSON('doctors').filter(d => d.status === 'published').length,
      reviews: readJSON('reviews').filter(r => r.status === 'approved').length
    });
  }

  // Consultation inquiries: public submission + admin-only review, stored in D1.
  if (resource === 'inquiries') {
    const db = env.DB;
    if (!db) return json({ error: 'Inquiry service is not configured (D1 binding DB missing).' }, 503);
    try {
      await ensureSchema(db);
    } catch (e) {
      console.error('Inquiry schema error:', e);
      return json({ error: 'Inquiry storage unavailable.' }, 503);
    }

    const waitUntil = (p) => {
      if (typeof context.waitUntil === 'function') return context.waitUntil(p);
      if (context.ctx && typeof context.ctx.waitUntil === 'function') return context.ctx.waitUntil(p);
      return p.catch(err => console.error('Background task failed:', err));
    };

    if (method === 'POST' && !id) {
      let body = {};
      try { body = await request.json(); } catch (e) { return json({ error: 'Invalid JSON body' }, 400); }
      const checked = validateInquiry(body);
      if (checked.error) return json({ error: checked.error }, 400);

      const ipHash = await hashIp(request.headers.get('CF-Connecting-IP') || '', env);
      if (await isRateLimited(db, ipHash)) {
        return json({ error: 'Too many requests. Please try again in a minute.' }, 429);
      }

      const inquiryId = 'inq-' + crypto.randomUUID().slice(0, 12);
      const saved = await saveInquiry(db, checked.data, ipHash, inquiryId);
      const record = { id: saved.id, created_at: saved.created_at, ...checked.data };
      waitUntil(sendInquiryNotification(env, db, record));
      return json({ id: saved.id, status: 'received' }, 201);
    }

    if (!isAdmin(request)) return json({ error: 'Unauthorized' }, 401);

    if (method === 'GET' && !id) {
      const limit = Math.min(Math.max(parseInt(query.limit) || 200, 1), 500);
      const stmt = query.status
        ? db.prepare('SELECT * FROM inquiries WHERE status = ? ORDER BY created_at DESC LIMIT ?').bind(query.status, limit)
        : db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC LIMIT ?').bind(limit);
      const { results } = await stmt.all();
      return json(results || []);
    }

    if (method === 'GET' && id) {
      const row = await db.prepare('SELECT * FROM inquiries WHERE id = ?').bind(id).first();
      return row ? json(row) : json({ error: 'Not found' }, 404);
    }

    if (method === 'PUT' && id) {
      let body = {};
      try { body = await request.json(); } catch (e) { return json({ error: 'Invalid JSON body' }, 400); }
      const allowed = ['new', 'replied', 'archived'];
      if (!allowed.includes(body.status)) return json({ error: 'Invalid status' }, 400);
      const row = await db.prepare('SELECT * FROM inquiries WHERE id = ?').bind(id).first();
      if (!row) return json({ error: 'Not found' }, 404);
      await db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').bind(body.status, id).run();
      return json({ ...row, status: body.status });
    }

    if (method === 'DELETE' && id) {
      await db.prepare('DELETE FROM inquiries WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }

    return json({ error: 'Method not allowed' }, 405);
  }

  if (resources.includes(resource)) {
    const list = readJSON(resource);

    if (method === 'GET' && !id) {
      const filtered = filterList(list, query);
      if (query.page) {
        const page = parseInt(query.page) || 1;
        const size = parseInt(query.size) || 12;
        const start = (page - 1) * size;
        return json({ total: filtered.length, page, size, items: filtered.slice(start, start + size) });
      }
      return json(filtered);
    }

    if (method === 'GET' && id) {
      const item = list.find(x => x.id === id);
      return item ? json(item) : json({ error: 'Not found' }, 404);
    }

    // Write operations are unavailable on a static Edge deployment.
    if (method === 'POST' || method === 'PUT' || method === 'DELETE') {
      return json({ error: 'This deployment is read-only. Data submission is not available.', readonly: true }, 405);
    }
  }

  return json({ error: 'API endpoint not found' }, 404);
}
