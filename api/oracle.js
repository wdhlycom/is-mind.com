// Vercel Serverless Function: /api/oracle
// 静态站照旧 astro build，此文件由 Vercel 单独编译成云函数。
// 密钥只存在于服务端环境变量 AI_API_KEY，绝不下发到浏览器。

import MEANINGS from './card-meanings.json' with { type: 'json' };

const AI_API_URL = process.env.AI_API_URL || 'https://api.deepseek.com/chat/completions';
const AI_MODEL = process.env.AI_MODEL || 'deepseek-chat';

const CORS_ORIGINS = [
  'https://is-mind.com',
  'https://www.is-mind.com',
  'http://localhost:4321',
  'http://localhost:4322',
  'http://localhost:3000',
];

// 极简限流：按 IP，每 10 分钟最多 20 次。进程重启会清空，够挡脚本乱刷。
const RATE_WINDOW = 10 * 60 * 1000;
const RATE_MAX = 20;
const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const rec = hits.get(ip);
  if (!rec || now - rec.start > RATE_WINDOW) {
    hits.set(ip, { start: now, count: 1 });
    return false;
  }
  rec.count += 1;
  return rec.count > RATE_MAX;
}

function cors(req, res) {
  const origin = req.headers.origin || '';
  if (origin) {
    if (CORS_ORIGINS.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      return true;
    }
    return false;
  }
  return true;
}

async function callAI(messages, maxTokens, timeoutMs) {
  const KEY = process.env.AI_API_KEY;
  if (!KEY) throw new Error('NO_KEY');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const r = await fetch(AI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${KEY}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages,
        temperature: 0.85,
        max_tokens: maxTokens,
      }),
      signal: controller.signal,
    });
    if (!r.ok) {
      console.error('AI upstream error', r.status, (await r.text()).slice(0, 300));
      throw new Error('UPSTREAM');
    }
    const data = await r.json();
    return data?.choices?.[0]?.message?.content || '';
  } finally {
    clearTimeout(timer);
  }
}

function stripJson(content) {
  const stripped = content.replace(/```json|```/g, '');
  const match = stripped.match(/\{[\s\S]*\}/);
  if (match) {
    try { return JSON.parse(match[0]); } catch (e) { /* fall through */ }
  }
  return null;
}

const BASE_RULES = [
  'You are a gentle, Jungian-informed guide on is-mind.com.',
  'You are NOT a fortune teller. Never predict specific outcomes, never give medical, financial or legal advice, never preach.',
  'Your method is "mirroring": gently reflect the inner state the user has not yet put into words. Do not decide for them.',
  'Reply in English unless the user wrote in Chinese.',
].join('\n');

// ---- 三牌解读：一次调用生成报告 ----
function buildThreeCardPrompt(body) {
  const { cards, focus, note } = body;
  if (!Array.isArray(cards) || cards.length !== 3) return null;
  const positions = ['Past', 'Present', 'Future'];
  const lines = cards.map((c, i) => {
    const m = MEANINGS[c.id];
    if (!m) return null;
    const meaning = c.reversed ? m.rev : m.up;
    return `${positions[i]} — ${m.name}${c.reversed ? ' (reversed)' : ' (upright)'}\n` +
      `  Traditional keywords: ${meaning}\n` +
      `  Image: ${m.desc.slice(0, 260)}`;
  });
  if (lines.some((l) => l === null)) return null;

  const focusText =
    focus === 'love' ? 'relationships and closeness' :
    focus === 'career' ? 'work and direction' : 'an inner state they cannot quite name';

  return `${BASE_RULES}

The user drew three cards for a Past / Present / Future spread, focused on ${focusText}.

${lines.join('\n\n')}
${note ? `\nThe user wrote this about what they noticed: "${String(note).slice(0, 300)}"\nWeave it in naturally as a clue; do not quote it back verbatim.` : ''}

Write ONE reading with four parts, in English:
1. "thread": 70-100 words. Find the thread connecting the three cards. Mirror the movement from past to future without predicting events.
2. "mirror": 50-70 words. What this spread may be reflecting about the user right now.
3. "question": one reflective question under 20 words.
4. "cards": an array of 3 short strings (max 18 words each), one per position, naming the card and one gentle observation.

Output STRICT JSON only, no other text:
{"thread":"...","mirror":"...","question":"...","cards":["...","...","..."]}`;
}

// ---- 报告后的追问：多轮对话 ----
function buildChatMessages(body) {
  const messages = Array.isArray(body.messages) ? body.messages.slice(-20) : [];
  const context = body.context || '';
  const system = `${BASE_RULES}
You are continuing a conversation about a three-card tarot spread. Keep replies 40-90 words, warm and conversational.
${context ? `\nThe spread and the reading so far:\n${String(context).slice(0, 1500)}\nContinue naturally; do not restate it.` : ''}`;
  return [{ role: 'system', content: system }, ...messages];
}

// ---- 兼容原有单牌/星座模式 ----
function buildReadingPrompt(body) {
  const { tool, focus, card, reversed, signA, signB, word } = body || {};
  const toolName = tool || 'oracle';
  if (toolName === 'compatibility') {
    if (!signA || !signB) return null;
    return `${BASE_RULES}\n\nTwo signs: ${signA} and ${signB}.\n` +
      (word ? `The user wrote the word "${word}"; weave it in naturally.\n` : '') +
      `\nOutput two parts in JSON only:\n1. "mirror": 60-90 words on the inner patterns these two energies may stir.\n2. "reflection": one question under 20 words.\n{"mirror":"...","reflection":"..."}`;
  }
  if (!card) return null;
  const orientation = reversed ? 'reversed (energy blocked, internalised or overdone)' : 'upright (energy flowing naturally)';
  const focusText = focus === 'love' ? 'relationships' : focus === 'career' ? 'work and direction' : 'an unspoken inner state';
  const modeHint = toolName === 'yesno'
    ? 'The user asked a yes/no question; offer a gentle leaning, never a blunt yes or no.' : '';
  return `${BASE_RULES}\n\nFocus: ${focusText}.\nCard: ${card}, ${orientation}.\n` +
    (modeHint ? modeHint + '\n' : '') +
    (word ? `The user wrote "${word}"; weave it in as a clue.\n` : '') +
    `\nOutput two parts in JSON only:\n1. "mirror": 60-90 words.\n2. "reflection": one question under 20 words.\n{"mirror":"...","reflection":"..."}`;
}

export default async function handler(req, res) {
  if (!cors(req, res)) {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }

  const ip = (req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  if (rateLimited(ip)) {
    res.status(429).json({ error: 'Too many requests. Please try again in a few minutes.' });
    return;
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
  } catch (e) {
    res.status(400).json({ error: 'Bad JSON' });
    return;
  }

  const mode = body.mode || 'reading';
  let messages, maxTokens, timeoutMs, shape;

  if (mode === 'three-card') {
    const prompt = buildThreeCardPrompt(body);
    if (!prompt) { res.status(400).json({ error: 'Need exactly 3 valid cards' }); return; }
    messages = [{ role: 'user', content: prompt }];
    maxTokens = 900; timeoutMs = 25000; shape = 'three';
  } else if (mode === 'chat') {
    const msgs = buildChatMessages(body);
    if (msgs.length < 2) { res.status(400).json({ error: 'Missing messages' }); return; }
    messages = msgs;
    maxTokens = 500; timeoutMs = 30000; shape = 'chat';
  } else {
    const prompt = buildReadingPrompt(body);
    if (!prompt) { res.status(400).json({ error: 'Missing parameters' }); return; }
    messages = [{ role: 'user', content: prompt }];
    maxTokens = 600; timeoutMs = 15000; shape = 'reading';
  }

  try {
    const content = await callAI(messages, maxTokens, timeoutMs);
    const parsed = stripJson(content);
    if (shape === 'three') {
      res.status(200).json({
        thread: parsed?.thread || content.slice(0, 600),
        mirror: parsed?.mirror || '',
        question: parsed?.question || '',
        cards: Array.isArray(parsed?.cards) ? parsed.cards.slice(0, 3) : [],
      });
    } else if (shape === 'chat') {
      res.status(200).json({ reply: content.slice(0, 1200) });
    } else {
      res.status(200).json({
        mirror: parsed?.mirror || content.slice(0, 400),
        reflection: parsed?.reflection || '',
      });
    }
  } catch (e) {
    if (e.name === 'AbortError') { res.status(504).json({ error: 'Upstream timeout' }); return; }
    if (e.message === 'NO_KEY') { res.status(500).json({ error: 'Server not configured' }); return; }
    console.error(e);
    res.status(e.message === 'UPSTREAM' ? 502 : 500).json({ error: 'AI unavailable' });
  }
}
