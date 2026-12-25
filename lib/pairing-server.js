// Web pairing for Sung Jinwoo MD — a small pairing page + JSON API
// served by the bot itself, so users can pair from a browser without
// a terminal or Telegram.
//
// No new dependencies: only node:http. main.js passes its own
// startSession / getPairedNumbers in via start({...}); this file
// never requires main.js (that would be a circular require). It
// reuses the exact same pairing mechanism as the WhatsApp .pair
// command and the Telegram /pair bot: startSession(number) returns
// { status: 'code', code, expiresIn } | { status: 'paired' } |
// { status: 'error', error }.
//
// Endpoints:
//   GET  /                       pairing page (form + steps)
//   POST /api/pair  {number}     -> { ok, code, expiresIn } | { ok:false, error }
//   GET  /api/status?number=     -> { ok, paired, number }
//   GET  /api/health             -> { ok, bot }
//
// CORS is open (Access-Control-Allow-Origin: *) so the separate
// pairing website (web-pairing-site.zip) can call this API from
// another host, e.g. a Vercel deployment.
// Port: process.env.PORT || 3000. A failure here must never crash
// the WhatsApp bot.

const http = require('http');
const { normalizePhone } = require('./utils');

const MAX_PENDING = 8;              // mirrors the pairing guard in main.js
const RATE_LIMIT = 5;               // /api/pair requests per IP ...
const RATE_WINDOW_MS = 10 * 60 * 1000; // ... per 10 minutes
const MAX_BODY = 4096;

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function page(botName) {
  const name = esc(botName || 'Sung Jinwoo MD');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${name} — Pairing</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; background: #0f0f1a; color: #eee;
         margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .card { background: #1a1a2e; border: 1px solid #2d2d4a; border-radius: 16px; padding: 28px;
          max-width: 420px; width: 100%; box-shadow: 0 12px 40px rgba(0,0,0,.5); }
  h1 { font-size: 22px; margin: 0 0 6px; text-align: center; }
  .sub { text-align: center; color: #aaa; font-size: 14px; margin-bottom: 20px; }
  label { display: block; font-size: 13px; color: #bbb; margin-bottom: 6px; }
  input { width: 100%; padding: 12px; border-radius: 10px; border: 1px solid #3a3a5c;
          background: #12122a; color: #fff; font-size: 16px; margin-bottom: 14px; }
  button { width: 100%; padding: 13px; border: 0; border-radius: 10px; background: #7c3aed; color: #fff;
           font-size: 16px; font-weight: 600; cursor: pointer; }
  button:disabled { opacity: .55; cursor: wait; }
  .code { display: none; text-align: center; margin: 20px 0 6px; }
  .code .value { font-size: 34px; font-weight: 800; letter-spacing: 4px; color: #a78bfa;
                 background: #12122a; border: 1px dashed #7c3aed; border-radius: 12px; padding: 14px; }
  .status { text-align: center; font-size: 14px; margin-top: 12px; min-height: 20px; }
  .ok { color: #4ade80; } .bad { color: #f87171; } .wait { color: #facc15; }
  ol { color: #ccc; font-size: 14px; line-height: 1.7; padding-left: 20px; margin: 18px 0 0; }
</style>
</head>
<body>
<div class="card">
  <h1>⚔️ ${name}</h1>
  <div class="sub">Pair your WhatsApp number to get your own bot session.</div>
  <label for="number">WhatsApp number (with country code)</label>
  <input id="number" type="tel" inputmode="numeric" placeholder="88017XXXXXXXX" autocomplete="tel">
  <button id="btn" onclick="getCode()">Get pairing code</button>
  <div class="code" id="codeBox"><div class="value" id="codeValue"></div></div>
  <div class="status" id="status"></div>
  <ol>
    <li>Enter your WhatsApp number above and tap <b>Get pairing code</b>.</li>
    <li>Open WhatsApp on that number.</li>
    <li>Go to <b>Linked devices → Link a device</b>.</li>
    <li>Choose <b>"Link with phone number instead"</b> and enter the code.</li>
    <li>The code is valid for about 2.5 minutes. If you get a newer code, use the newest one only.</li>
  </ol>
</div>
<script>
let pollTimer = null;
function setStatus(text, cls) {
  const el = document.getElementById('status');
  el.textContent = text;
  el.className = 'status ' + (cls || '');
}
async function getCode() {
  const btn = document.getElementById('btn');
  const number = document.getElementById('number').value.replace(/\\D/g, '');
  if (number.length < 10 || number.length > 15) { setStatus('Enter a valid number with country code (10-15 digits).', 'bad'); return; }
  btn.disabled = true;
  setStatus('Requesting pairing code...', 'wait');
  try {
    const res = await fetch('/api/pair', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ number }) });
    const data = await res.json().catch(() => ({}));
    if (data.ok && data.code) {
      document.getElementById('codeValue').textContent = data.code;
      document.getElementById('codeBox').style.display = 'block';
      setStatus('Enter this code in WhatsApp. Waiting for connection...', 'wait');
      pollStatus(number);
    } else if (data.ok && data.paired) {
      setStatus('✅ This number is already paired and connected.', 'ok');
    } else {
      setStatus(data.error || 'Could not generate a code, please try again.', 'bad');
    }
  } catch (e) {
    setStatus('Could not reach the bot server. Please try again in a moment.', 'bad');
  } finally {
    btn.disabled = false;
  }
}
function pollStatus(number) {
  clearInterval(pollTimer);
  let tries = 0;
  pollTimer = setInterval(async () => {
    tries++;
    if (tries > 36) { clearInterval(pollTimer); setStatus('Code expired. Tap Get pairing code for a new one.', 'bad'); return; }
    try {
      const res = await fetch('/api/status?number=' + encodeURIComponent(number));
      const data = await res.json().catch(() => ({}));
      if (data.ok && data.paired) {
        clearInterval(pollTimer);
        setStatus('✅ Connected! Your number is now paired.', 'ok');
      }
    } catch (e) { /* keep polling */ }
  }, 5000);
}
document.getElementById('number').addEventListener('keydown', (e) => { if (e.key === 'Enter') getCode(); });
</script>
</body>
</html>`;
}

function createServer({ startSession, getPairedNumbers, pendingCount, botName } = {}) {
  const rate = new Map(); // ip -> [timestamps]

  function rateLimited(ip) {
    const now = Date.now();
    const list = (rate.get(ip) || []).filter(t => now - t < RATE_WINDOW_MS);
    if (list.length >= RATE_LIMIT) { rate.set(ip, list); return true; }
    list.push(now);
    rate.set(ip, list);
    return false;
  }

  function sendJson(res, status, obj) {
    const body = JSON.stringify(obj);
    res.writeHead(status, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end(body);
  }

  async function handlePair(req, res) {
    const ip = req.socket?.remoteAddress || 'unknown';
    if (rateLimited(ip)) return sendJson(res, 429, { ok: false, error: 'Too many pairing requests. Please wait a few minutes and try again.' });

    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > MAX_BODY) return sendJson(res, 413, { ok: false, error: 'Request too large.' });
    }
    let body;
    try { body = JSON.parse(raw || '{}'); } catch { return sendJson(res, 400, { ok: false, error: 'Invalid request.' }); }

    const number = normalizePhone(String(body.number || ''));
    if (!number || !/^\d{10,15}$/.test(number)) {
      return sendJson(res, 400, { ok: false, error: 'Enter a valid WhatsApp number with country code (10-15 digits).' });
    }
    const pending = typeof pendingCount === 'function' ? pendingCount() : 0;
    if (pending >= MAX_PENDING) {
      return sendJson(res, 429, { ok: false, error: 'Too many pairing requests right now, please try again in a minute.' });
    }
    if (typeof startSession !== 'function') {
      return sendJson(res, 503, { ok: false, error: 'Pairing is not available right now.' });
    }

    let result;
    try {
      result = await startSession(number, false, { notify: () => {} });
    } catch (e) {
      console.log('  ! Web pairing error:', String(e?.message || e).slice(0, 80));
      return sendJson(res, 500, { ok: false, error: 'Could not generate a code, please try again.' });
    }
    if (result?.status === 'code') {
      return sendJson(res, 200, { ok: true, code: result.code, expiresIn: result.expiresIn || 150, number });
    }
    if (result?.status === 'paired') {
      return sendJson(res, 200, { ok: true, paired: true, number });
    }
    return sendJson(res, 500, { ok: false, error: result?.error || 'Could not generate a code, please try again.' });
  }

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      if (req.method === 'OPTIONS') {
        res.writeHead(204, {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type'
        });
        return res.end();
      }
      if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
        return res.end(page(botName));
      }
      if (req.method === 'POST' && url.pathname === '/api/pair') return await handlePair(req, res);
      if (req.method === 'GET' && url.pathname === '/api/status') {
        const number = normalizePhone(url.searchParams.get('number') || '');
        if (!number || !/^\d{10,15}$/.test(number)) {
          return sendJson(res, 400, { ok: false, error: 'Enter a valid WhatsApp number with country code (10-15 digits).' });
        }
        let paired = false;
        try { paired = typeof getPairedNumbers === 'function' && getPairedNumbers().includes(number); } catch {}
        return sendJson(res, 200, { ok: true, paired, number });
      }
      if (req.method === 'GET' && url.pathname === '/api/health') {
        return sendJson(res, 200, { ok: true, bot: botName || 'Sung Jinwoo MD' });
      }
      return sendJson(res, 404, { ok: false, error: 'Not found.' });
    } catch (e) {
      console.log('  ! Web pairing request error:', String(e?.message || e).slice(0, 80));
      try { sendJson(res, 500, { ok: false, error: 'Something went wrong, please try again.' }); } catch {}
    }
  });

  return server;
}

function start(deps = {}) {
  const port = Number(deps.port || process.env.PORT || 3000);
  let server;
  try {
    server = createServer(deps);
  } catch (e) {
    console.log('  ! Web pairing failed to start:', String(e?.message || e).slice(0, 80));
    return null;
  }
  server.on('error', (e) => {
    if (e.code === 'EADDRINUSE') console.log(`  ! Web pairing port ${port} is already in use — pairing page disabled, bot keeps running`);
    else console.log('  ! Web pairing server error:', String(e?.message || e).slice(0, 80));
  });
  try {
    server.listen(port, () => console.log(`  ✔ Web pairing page listening on port ${port}`));
  } catch (e) {
    console.log('  ! Web pairing failed to listen:', String(e?.message || e).slice(0, 80));
    return null;
  }
  return server;
}

module.exports = { start, createServer };
