/**
 * api/chat.js — وسيط آمن بين الموقع و Groq (Vercel Serverless Function)
 * المفتاح يُقرأ من Environment Variable اسمه GROQ_API_KEY ولا يظهر للمتصفح أبداً.
 *
 * متغيرات اختيارية:
 *   ALLOWED_ORIGINS  دومينات إضافية مسموحة (مفصولة بفاصلة) مثل دومين مخصص:
 *                    https://cs.example.com
 *   (نفس دومين الموقع على Vercel مسموح تلقائياً)
 */
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const ALLOWED_MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
const MAX_MESSAGES = 30;
const MAX_CHARS = 40000;
const MAX_TOKENS = 4096;

function originAllowed(req) {
  const origin = req.headers.origin || '';
  if (!origin) return false;
  let host = '';
  try { host = new URL(origin).host; } catch { return false; }
  if (host === req.headers.host) return true; // نفس الموقع (Production / Preview)
  const extra = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  return extra.includes(origin);
}

function fail(res, status, message) {
  res.status(status).setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: { message } }));
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') return fail(res, 405, 'Method not allowed');
  if (!originAllowed(req)) return fail(res, 403, 'Origin not allowed');
  if (!process.env.GROQ_API_KEY) return fail(res, 500, 'Server is not configured (missing GROQ_API_KEY)');

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || typeof body !== 'object') return fail(res, 400, 'Invalid JSON');

  if (!ALLOWED_MODELS.includes(body.model)) return fail(res, 400, 'Model not allowed');
  if (!Array.isArray(body.messages) || !body.messages.length || body.messages.length > MAX_MESSAGES)
    return fail(res, 400, 'Invalid messages');
  const total = body.messages.reduce((n, m) => n + String(m?.content || '').length, 0);
  if (total > MAX_CHARS) return fail(res, 400, 'Message too long');

  const payload = {
    model: body.model,
    messages: body.messages.map(m => ({
      role: ['system', 'user', 'assistant'].includes(m?.role) ? m.role : 'user',
      content: String(m?.content || '')
    })),
    temperature: Math.min(Math.max(Number(body.temperature) || 0.7, 0), 1.2),
    max_tokens: Math.min(Number(body.max_tokens) || MAX_TOKENS, MAX_TOKENS),
    reasoning_effort: 'low',
    stream: true
  };

  const controller = new AbortController();
  req.on('close', () => controller.abort());

  let upstream;
  try {
    upstream = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
  } catch (e) {
    return fail(res, 502, 'Upstream connection failed');
  }

  res.status(upstream.status);
  res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
  res.setHeader('X-Accel-Buffering', 'no');

  try {
    for await (const chunk of upstream.body) res.write(chunk);
  } catch (e) { /* العميل أغلق الاتصال */ }
  res.end();
};
