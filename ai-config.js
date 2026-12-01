/**
 * ai-config.js — إعدادات المساعد الذكي (بدون أي مفتاح)
 * ⚠️ لا تكتب مفتاح الـ API هنا أبداً. المفتاح يوضع فقط في Vercel:
 *    Settings → Environment Variables → GROQ_API_KEY
 * الموقع يرسل الأسئلة إلى /api/chat (ملف api/chat.js) وهو اللي يستخدم المفتاح على السيرفر.
 */
window.AI_CONFIG = {
  provider: 'groq',
  apiKey: '',
  model: 'openai/gpt-oss-120b',
  fallbackModels: ['openai/gpt-oss-20b'],
  proxyUrl: '/api/chat',
  temperature: 0.7,
  maxOutputTokens: 8192
};
