// api/oracle.js —— 部署在 Vercel 上，作为三个互动板块（抽牌/是或否/星座）共用的 AI 中转。
// 作用：接收网页发来的「板块 + 状态 + 牌名/星座 + 用户写的一个词」，
//       用服务端密钥调用 DeepSeek，把结果转回网页。密钥不出服务器。

// DeepSeek 配置（优先读环境变量，没配就用默认值）
const AI_API_URL = process.env.AI_API_URL || 'https://api.deepseek.com/chat/completions';
const AI_MODEL = process.env.AI_MODEL || 'deepseek-chat';

export default async function handler(req, res) {
  // CORS：允许来自本站的跨域请求（本地预览可能跑 4321/4322 等端口）
  const origin = req.headers.origin || '';
  const allowedOrigins = [
    'https://is-mind.com',
    'https://www.is-mind.com',
    'http://localhost:4321',
    'http://localhost:4322',
    'http://localhost:3000',
  ];
  if (origin) {
    if (allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    } else {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // 预检请求
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  // 只允许 POST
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

  const { tool, focus, card, reversed, signA, signB, word } = body || {};

  // 密钥：在 Vercel 环境变量里配，名字叫 AI_API_KEY（填你的 DeepSeek key）
  const API_KEY = process.env.AI_API_KEY;
  if (!API_KEY) {
    res.status(500).json({ error: 'Server not configured' });
    return;
  }

  // 根据板块拼 prompt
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
    // oracle（抽牌）与 yesno（是/否）共用这一套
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
    const timer = setTimeout(() => controller.abort(), 15000); // 15 秒超时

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
    // 从 AI 输出里抠出 JSON（AI 有时会多输出前后缀或 ```json 包裹）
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
      console.error('AI timeout');
      res.status(504).json({ error: 'Upstream timeout' });
    } else {
      console.error(e);
      res.status(500).json({ error: 'Internal error' });
    }
  }
}
