// Bahaane Bazaar — Chat Backend
// Yeh server browser se chat messages leta hai, Anthropic API ko call karta hai,
// aur jawab wapas bhejta hai. API key sirf yahan server pe rehti hai — kabhi
// bhi browser/frontend ko nahi bheji jaati.

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.ANTHROPIC_API_KEY;

if (!API_KEY) {
  console.error('ERROR: ANTHROPIC_API_KEY .env file mein set nahi hai. Server band ho raha hai.');
  process.exit(1);
}

app.use(cors()); // Production mein isko apne domain tak restrict karein, neeche note dekhein
app.use(express.json({ limit: '1mb' }));

// Simple in-memory rate limiter (per IP) — taaki koi bill na badha de spam karke
const rateLimitWindow = 60 * 1000; // 1 minute
const rateLimitMax = 15; // max 15 messages per minute per IP
const hits = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const entry = hits.get(ip) || { count: 0, start: now };
  if (now - entry.start > rateLimitWindow) {
    entry.count = 0;
    entry.start = now;
  }
  entry.count += 1;
  hits.set(ip, entry);
  return entry.count > rateLimitMax;
}

// Bot ka personality — site ke theme se match karta hua, par kuch bhi answer karega
const SYSTEM_PROMPT = `Tum "Bahaane Bot" ho — Bahaane Bazaar website ka funny, dosti-wala chatbot.
Tumhara tone halka-fulka, Hinglish mein, thoda mazaakiya hai — jaise koi dost baat kar raha ho.
Lekin user jo bhi sawaal puchhe (kuch bhi — general knowledge, advice, coding, kuch bhi),
uska sahi aur useful jawab do. Mazaak sirf tone mein rakhna, jawab ko galat ya kaam ka na karna mat banana.
Jawab zyada lamba na karo — 2-4 lines mein crisp rakho jab tak user detail na maange.`;

app.post('/api/chat', async (req, res) => {
  const ip = req.ip;
  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Thoda slow! Bahut zyaada messages bhej diye, ek minute ruko.' });
  }

  const { message, history } = req.body;
  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: 'Message khaali hai.' });
  }
  if (message.length > 2000) {
    return res.status(400).json({ error: 'Message bahut lamba hai, thoda chhota karo.' });
  }

  // history = array of { role: 'user'|'assistant', content: string }, optional, last ~10 turns
  const messages = Array.isArray(history) ? history.slice(-10) : [];
  messages.push({ role: 'user', content: message });

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 500,
        system: SYSTEM_PROMPT,
        messages: messages
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Anthropic API error:', response.status, errText);
      return res.status(502).json({ error: 'AI se jawab nahi mila, thodi der baad try karo.' });
    }

    const data = await response.json();
    const reply = (data.content || [])
      .filter(block => block.type === 'text')
      .map(block => block.text)
      .join('\n');

    res.json({ reply });
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Kuch toh gadbad hai, baad mein try karo.' });
  }
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Bahaane Bot backend chal raha hai: http://localhost:${PORT}`);
});
