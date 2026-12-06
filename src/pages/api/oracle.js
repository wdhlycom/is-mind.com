// api/oracle.js —— 部署在 Vercel 上，作为互动板块（抽牌/是或否/星座 + 自由对话）共用的 AI 中转。
// 两种模式：
//   1. reading  —— 一次性的牌面/星座解读（返回 {mirror, reflection}）
//   2. chat     —— 多轮自由对话（接收 messages 数组，返回 {reply}）
// 密钥不出服务器。

const AI_API_URL = process.env.AI_API_URL || 'https://api.deepseek.com/chat/completions';
const AI_MODEL = process.env.AI_MODEL || 'deepseek-chat';

const CORS_ORIGINS = [
  'https://is-mind.com',
  'https://www.is-mind.com',
  'http://localhost:4321',
  'http://localhost:4322',
  'http://localhost:3000',
];

export default async function handler(req, res) {
  // ---- CORS ----
  const origin = req.headers.origin || '';
  if (origin) {
    if (CORS_ORIGINS.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    } else {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch (e) {
    res.status(400).json({ error: 'Bad JSON' });
    return;
  }

  const API_KEY = process.env.AI_API_KEY;
  if (!API_KEY) {
    res.status(500).json({ error: 'Server not configured' });
    return;
  }

  const mode = body?.mode || 'reading';

  if (mode === 'chat') {
    return handleChat(body, res);
  }
  return handleReading(body, res);
}

// ============ 多轮自由对话 ============
async function handleChat(body, res) {
  const messages = Array.isArray(body?.messages) ? body.messages : [];
  if (messages.length === 0) {
    res.status(400).json({ error: 'Missing messages' });
    return;
  }

  // 从上下文里带上的牌面/星座信息（可选），让 AI 记住用户正在解读什么
  const context = body?.context || '';
  const system = [
    '你是 is-mind.com 的灵性引导者，用荣格心理学的视角温柔地对话。',
    '你是一个温和、克制、有共情的倾听者，不是算命先生。',
    '你绝不预测具体吉凶祸福，绝不给出医疗、财务、法律建议，绝不说教。',
    '你的方式是「镜照」：把用户还没说出口的内心状态轻轻照见出来，而不是替用户做决定。',
    '每次回复控制在 40–90 词，口语化、真诚，像一位懂心理学的朋友在聊天。',
    '如果用户情绪低落，先接住情绪，再轻轻引导。',
    '用英文回复，除非用户用中文，那你就用中文。',
    context ? `\n当前对话的背景是：${context}\n请自然地延续这个背景，不要生硬地重述。` : '',
  ].join('\n');

  const payloadMessages = [
    { role: 'system', content: system },
    ...messages.slice(-20), // 最多带最近 20 条，防止超长
  ];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000); // 聊天给 30 秒

    const r = await fetch(AI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: payloadMessages,
        temperature: 0.85,
        max_tokens: 700,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!r.ok) {
      const t = await r.text();
      console.error('AI chat error', r.status, t.slice(0, 300));
      res.status(502).json({ error: 'Upstream error' });
      return;
    }

    const data = await r.json();
    const reply = data?.choices?.[0]?.message?.content || '';
    res.status(200).json({ reply });
  } catch (e) {
    if (e.name === 'AbortError') {
      res.status(504).json({ error: 'Upstream timeout' });
    } else {
      console.error(e);
      res.status(500).json({ error: 'Internal error' });
    }
  }
}

// ============ 一次性解读 ============
async function handleReading(body, res) {
  const { tool, focus, card, reversed, signA, signB, word } = body || {};

  let prompt;
  const toolName = tool || 'oracle';

  if (toolName === 'compatibility') {
    if (!signA || !signB) {
      res.status(400).json({ error: 'Missing signs' });
      return;
    }
    prompt =
      `你是一位用荣格心理学视角解读星座关系的引导者。语气温和、克制、有共情，绝不说教，绝不预测具体吉凶，也绝不给出医疗、财务、法律建议。\n\n` +
      `两个星座：${signA} 与 ${signB}。\n` +
      (word ? `用户自己写下的一个词是「${word}」，请把这个词自然地带进解读里。\n` : '') +
      `\n请输出两段，用英文（除非用户写的词是中文，那就用中文）：\n` +
      `1. mirror：一段 60–90 词的「关系镜照」，照见这两个星座能量相遇时可能激发的内在模式，不要给打分，不要点破。\n` +
      `2. reflection：一句 20 词以内的「反思问题」，引导用户继续想。\n\n` +
      `严格按以下 JSON 格式输出，不要输出任何其他文字：\n` +
      `{"mirror":"...","reflection":"..."}`;
  } else {
    if (!card) {
      res.status(400).json({ error: 'Missing card' });
      return;
    }
    const orientation = reversed ? 'reversed (能量受阻、内化或过度)' : 'upright (能量自然流露)';
    const focusText =
      focus === 'love' ? '感情与人际' :
      focus === 'career' ? '工作与方向' : '难以言说的内在状态';
    const modeHint = toolName === 'yesno'
      ? '用户在问一个「是或否」的问题，请给一个温和的倾向性镜照，而不是生硬的是/否。'
      : '';

    prompt =
      `你是一位用荣格心理学视角解读塔罗牌的引导者。语气温和、克制、有共情，绝不说教，绝不预测具体吉凶，也绝不给出医疗、财务、法律建议。\n\n` +
      `用户当前关注：${focusText}。\n` +
      `抽到的牌：${card}，${orientation}。\n` +
      (modeHint ? modeHint + '\n' : '') +
      (word ? `用户自己写下的一个词是「${word}」，请把这个词自然地带进解读里，让它成为解读的线索。\n` : '') +
      `\n请输出两段，用英文（除非用户写的词是中文，那就用中文）：\n` +
      `1. mirror：一段 60–90 词的「心理镜照」，像在照见用户当下还没说出口的内心状态，不要点破，只照见。\n` +
      `2. reflection：一句 20 词以内的「今日反思」问题，引导用户继续想。\n\n` +
      `严格按以下 JSON 格式输出，不要输出任何其他文字：\n` +
      `{"mirror":"...","reflection":"..."}`;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    const r = await fetch(AI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.8,
        max_tokens: 600,
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!r.ok) {
      const t = await r.text();
      console.error('AI error', r.status, t.slice(0, 300));
      res.status(502).json({ error: 'Upstream error' });
      return;
    }

    const data = await r.json();
    const content = data?.choices?.[0]?.message?.content || '';
    const stripped = content.replace(/```json|```/g, '');
    const match = stripped.match(/\{[\s\S]*\}/);
    let parsed = null;
    if (match) {
      try { parsed = JSON.parse(match[0]); } catch (e) { parsed = null; }
    }

    res.status(200).json({
      mirror: parsed?.mirror || stripped.slice(0, 400) || content.slice(0, 400),
      reflection: parsed?.reflection || '',
    });
  } catch (e) {
    if (e.name === 'AbortError') {
      res.status(504).json({ error: 'Upstream timeout' });
    } else {
      console.error(e);
      res.status(500).json({ error: 'Internal error' });
    }
  }
}
