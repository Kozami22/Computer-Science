/**
 * functions/api/chat.js — وسيط آمن بين الموقع و Groq (Cloudflare Pages Functions)
 * نفس عمل api/chat.js على Vercel. المفتاح يُقرأ من متغير بيئة GROQ_API_KEY ولا يظهر للمتصفح.
 * الموقع ينادي /api/chat، فما نحتاج تغيير أي شي بـ ai-config.js.
 *
 * متغيرات (Cloudflare Pages → Settings → Variables and Secrets):
 *   GROQ_API_KEY     (Secret)  مفتاح Groq الجديد
 *   ALLOWED_ORIGINS  (اختياري) دومينات إضافية مثل دومين مخصص، مفصولة بفاصلة
 */
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const ALLOWED_MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
const MAX_MESSAGES = 30;
const MAX_CHARS = 40000;
const MAX_TOKENS = 4096;

const fail = (status, message) =>
  new Response(JSON.stringify({ error: { message } }), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  });

function originAllowed(request, env) {
  const origin = request.headers.get('Origin') || '';
  if (!origin) return false;
  let host = '';
  try { host = new URL(origin).host; } catch { return false; }
  if (host === new URL(request.url).host) return true; // نفس الموقع
  const extra = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  return extra.includes(origin);
}

export async function onRequestPost({ request, env }) {
  if (!originAllowed(request, env)) return fail(403, 'Origin not allowed');
  if (!env.GROQ_API_KEY) return fail(500, 'Server is not configured (missing GROQ_API_KEY)');

  let body;
  try { body = await request.json(); } catch { return fail(400, 'Invalid JSON'); }

  if (!ALLOWED_MODELS.includes(body?.model)) return fail(400, 'Model not allowed');
  if (!Array.isArray(body.messages) || !body.messages.length || body.messages.length > MAX_MESSAGES)
    return fail(400, 'Invalid messages');
  const total = body.messages.reduce((n, m) => n + String(m?.content || '').length, 0);
  if (total > MAX_CHARS) return fail(400, 'Message too long');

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

  let upstream;
  try {
    upstream = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: request.signal
    });
  } catch {
    return fail(502, 'Upstream connection failed');
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      'Content-Type': upstream.headers.get('Content-Type') || 'application/json',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no'
    }
  });
}

export async function onRequest() {
  return fail(405, 'Method not allowed');
}
