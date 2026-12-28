// Consultation inquiries: D1 persistence + email notification via Resend HTTP API.
// Required bindings/secrets: DB (D1), RESEND_API_KEY (secret), NOTIFY_TO.
// Optional: MAIL_FROM, MAIL_API_URL, NOTIFY_SUBJECT_PREFIX.

const EMAIL_RE = /^[^\s@<>\r\n,;]+@[^\s@<>\r\n,;]+\.[^\s@<>\r\n,;]+$/;
const MAX_LEN = { name: 120, email: 200, country: 120, topic: 160, content: 4000 };
const HOSPITAL_RE = /^h-\d{3,4}$/;

export function validateInquiry(body) {
  if (!body || typeof body !== 'object') return { error: 'Invalid payload' };
  // Honeypot: hidden field must stay empty.
  if (body.website) return { error: 'Invalid submission' };

  const out = {};
  for (const [field, max] of Object.entries(MAX_LEN)) {
    const v = body[field];
    if (typeof v !== 'string') return { error: 'Missing field: ' + field };
    const s = v.trim();
    if (!s) return { error: 'Missing field: ' + field };
    if (s.length > max) return { error: 'Field too long: ' + field };
    out[field] = s;
  }
  if (!EMAIL_RE.test(out.email)) return { error: 'Invalid email address' };
  const hospital = typeof body.hospital === 'string' ? body.hospital.trim() : '';
  if (hospital && !HOSPITAL_RE.test(hospital)) return { error: 'Invalid hospital reference' };
  out.hospital = hospital;
  return { data: out };
}

export async function ensureSchema(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    country TEXT NOT NULL,
    topic TEXT NOT NULL,
    content TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL,
    ip_hash TEXT,
    notify_status TEXT NOT NULL DEFAULT 'pending',
    notify_error TEXT
  )`).run();
  try {
    await db.prepare('ALTER TABLE inquiries ADD COLUMN hospital TEXT').run();
  } catch (e) {
    // Column already exists on deployed D1 — safe to ignore.
  }
}

export async function hashIp(ip, env) {
  if (!ip) return null;
  const salt = env.INQUIRY_IP_SALT || 'hospitalchina-inquiries';
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + ip));
  return Array.from(new Uint8Array(buf)).slice(0, 12).map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function isRateLimited(db, ipHash, seconds = 60, max = 2) {
  if (!ipHash) return false;
  const since = new Date(Date.now() - seconds * 1000).toISOString();
  const row = await db.prepare(
    'SELECT COUNT(*) AS n FROM inquiries WHERE ip_hash = ? AND created_at >= ?'
  ).bind(ipHash, since).first();
  return Number(row?.n || 0) >= max;
}

export async function saveInquiry(db, data, ipHash, id) {
  const createdAt = new Date().toISOString();
  await db.prepare(
    `INSERT INTO inquiries (id, name, email, country, topic, content, hospital, status, created_at, ip_hash, notify_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?, ?, 'pending')`
  ).bind(id, data.name, data.email, data.country, data.topic, data.content, data.hospital || '', createdAt, ipHash).run();
  return { id, created_at: createdAt };
}

export function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  }[c]));
}

export async function setNotifyStatus(db, id, status, errorText = '') {
  try {
    await db.prepare('UPDATE inquiries SET notify_status = ?, notify_error = ? WHERE id = ?')
      .bind(status, String(errorText || '').slice(0, 500), id).run();
  } catch (e) {
    console.error('Failed to update notify_status:', e);
  }
}

export function buildInquiryMail(env, inquiry) {
  const prefix = env.NOTIFY_SUBJECT_PREFIX || '[hospitalchina.org]';
  const subject = `${prefix} New consultation request from ${inquiry.country} - ${inquiry.topic}`;
  const text = [
    'New consultation request received on hospitalchina.org',
    '',
    'ID: ' + inquiry.id,
    'Time (UTC): ' + inquiry.created_at,
    'Name: ' + inquiry.name,
    'Email: ' + inquiry.email,
    'Country / Region: ' + inquiry.country,
    'Topic: ' + inquiry.topic,
    ...(inquiry.hospital ? ['Hospital ID: ' + inquiry.hospital] : []),
    '',
    'Message:',
    inquiry.content
  ].join('\n');
  const e = escapeHtml;
  const rows = [
    ['ID', inquiry.id],
    ['Time (UTC)', inquiry.created_at],
    ['Name', inquiry.name],
    ['Email', inquiry.email],
    ['Country / Region', inquiry.country],
    ['Topic', inquiry.topic],
    ...(inquiry.hospital ? [['Hospital', inquiry.hospital]] : [])
  ].map(([k, v]) => `<tr><td style="padding:6px 12px;color:#64748b;font-weight:600">${e(k)}</td><td style="padding:6px 12px">${e(v)}</td></tr>`).join('');
  const html = `<div style="font-family:Arial,sans-serif;max-width:640px;color:#0f172a">
    <h2 style="margin:0 0 12px">New consultation request</h2>
    <table style="border-collapse:collapse;width:100%;background:#f8fafc;border:1px solid #e2e8f0">${rows}</table>
    <h3 style="margin:18px 0 8px">Message</h3>
    <div style="white-space:pre-wrap;line-height:1.6;border:1px solid #e2e8f0;padding:12px">${e(inquiry.content)}</div>
    <p style="color:#64748b;font-size:12px;margin-top:16px">Reply directly to this email to reach the visitor (Reply-To is set to their email).</p>
  </div>`;
  return { subject, text, html };
}

export async function sendInquiryNotification(env, db, inquiry) {
  const apiKey = env.RESEND_API_KEY;
  const to = env.NOTIFY_TO;
  if (!apiKey) {
    await setNotifyStatus(db, inquiry.id, 'not_configured', 'RESEND_API_KEY missing');
    return { ok: false, reason: 'MAIL_KEY_MISSING' };
  }
  if (!to) {
    await setNotifyStatus(db, inquiry.id, 'not_configured', 'NOTIFY_TO missing');
    return { ok: false, reason: 'MAIL_TO_MISSING' };
  }

  const { subject, text, html } = buildInquiryMail(env, inquiry);
  const payload = {
    from: env.MAIL_FROM || 'HospitalChina <onemail@onemail.resend.dev>',
    to: to.split(',').map(s => s.trim()).filter(Boolean),
    reply_to: inquiry.email,
    subject,
    text,
    html
  };

  try {
    const res = await fetch(env.MAIL_API_URL || 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const detail = (await res.text()).slice(0, 400);
      await setNotifyStatus(db, inquiry.id, 'failed', `HTTP ${res.status}: ${detail}`);
      console.error('Inquiry notification failed:', res.status, detail);
      return { ok: false, reason: 'MAIL_HTTP_' + res.status };
    }
    await setNotifyStatus(db, inquiry.id, 'sent');
    return { ok: true };
  } catch (e) {
    await setNotifyStatus(db, inquiry.id, 'failed', String(e && e.message || e));
    console.error('Inquiry notification error:', e);
    return { ok: false, reason: 'MAIL_ERROR' };
  }
}
