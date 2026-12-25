// ╔══════════════════════════════════════════════════════════════════╗
// ║  ⚔️  SUNG JINWOO MD — Web Pairing (built into the bot)          ║
// ║                                                                  ║
// ║  Owner   : ❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥                            ║
// ║  Team    : DARK KNIFE TEAM                                       ║
// ║  Channel : https://whatsapp.com/channel/0029VbD12tM4tRrsZRGbyF3p ║
// ║  Portal  : https://gojoxkaguya-pairing.vercel.app/               ║
// ║                                                                  ║
// ║  This is a FREE share for DARK KNIFE TEAM channel members.       ║
// ║  Do not sell it. Do not remove the credits. See CREDITS.md.      ║
// ║  Arise, Shadow Monarch 👑                                        ║
// ╚══════════════════════════════════════════════════════════════════╝
//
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

// Pairing page — Apple-style glass interface, same design as the
// separate pairing website. Credits: Sung Jinwoo MD by
// ❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥 • DARK KNIFE TEAM — keep them.
function page(botName) {
  const name = esc(botName || 'Sung Jinwoo MD');
  return `<!DOCTYPE html>
<!--
  ⚔️ SUNG JINWOO MD — Web Pairing (built into the bot)
  Owner: ❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥 • Team: DARK KNIFE TEAM
  Channel: https://whatsapp.com/channel/0029VbD12tM4tRrsZRGbyF3p
  Portal: https://gojoxkaguya-pairing.vercel.app/
  Free share for channel members — do not sell, keep the credits.
-->
<html lang="en" data-theme="dark">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>${name} — Pairing</title>
<meta name="author" content="❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥 — DARK KNIFE TEAM">
<meta name="description" content="Sung Jinwoo MD web pairing — pair your WhatsApp number and get your own bot session. Free share by DARK KNIFE TEAM. Channel: https://whatsapp.com/channel/0029VbD12tM4tRrsZRGbyF3p">
<meta name="theme-color" content="#0b0b18">
<meta property="og:type" content="website">
<meta property="og:title" content="Sung Jinwoo MD — Pairing">
<meta property="og:description" content="Pair your WhatsApp number to get your own Sung Jinwoo MD bot session. By DARK KNIFE TEAM — free share, do not sell.">
<meta property="og:image" content="https://files.catbox.moe/a7xhb5.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Sung Jinwoo MD — Pairing">
<meta name="twitter:description" content="Pair your WhatsApp number to get your own Sung Jinwoo MD bot session. By DARK KNIFE TEAM.">
<meta name="twitter:image" content="https://files.catbox.moe/a7xhb5.png">
<link rel="icon" href="https://files.catbox.moe/a7xhb5.png">
<script>
/* Theme before first paint (no flash) — Sung Jinwoo MD • DARK KNIFE TEAM */
(function () {
  try {
    var saved = localStorage.getItem('sjw-theme');
    var theme = saved || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) { /* keep default dark */ }
})();
</script>
<style>
  /* Sung Jinwoo MD — pairing interface • Apple-style glassmorphism
     by DARK KNIFE TEAM • Owner: ❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥 — keep the credits. */
  :root {
    --accent-1: #7c3aed;
    --accent-2: #2563eb;
    --accent-3: #db2777;
    --radius-card: 30px;
    --radius-ctl: 16px;
  }
  html[data-theme="dark"] {
    --bg: #06060f;
    --text: #f5f5f7;
    --muted: rgba(235, 235, 245, 0.62);
    --faint: rgba(235, 235, 245, 0.42);
    --glass: rgba(255, 255, 255, 0.07);
    --glass-strong: rgba(255, 255, 255, 0.11);
    --glass-border: rgba(255, 255, 255, 0.16);
    --glass-highlight: rgba(255, 255, 255, 0.22);
    --input-bg: rgba(255, 255, 255, 0.06);
    --shadow: 0 24px 60px rgba(0, 0, 0, 0.55), 0 4px 18px rgba(0, 0, 0, 0.4);
    --code-text: #c4b5fd;
    --blob-1: rgba(124, 58, 237, 0.55);
    --blob-2: rgba(37, 99, 235, 0.5);
    --blob-3: rgba(219, 39, 119, 0.42);
    color-scheme: dark;
  }
  html[data-theme="light"] {
    --bg: #e8eaf4;
    --text: #1d1d1f;
    --muted: rgba(60, 60, 67, 0.68);
    --faint: rgba(60, 60, 67, 0.48);
    --glass: rgba(255, 255, 255, 0.5);
    --glass-strong: rgba(255, 255, 255, 0.68);
    --glass-border: rgba(255, 255, 255, 0.75);
    --glass-highlight: rgba(255, 255, 255, 0.9);
    --input-bg: rgba(255, 255, 255, 0.55);
    --shadow: 0 24px 60px rgba(80, 70, 160, 0.22), 0 4px 18px rgba(80, 70, 160, 0.14);
    --code-text: #6d28d9;
    --blob-1: rgba(167, 139, 250, 0.65);
    --blob-2: rgba(96, 165, 250, 0.6);
    --blob-3: rgba(244, 114, 182, 0.5);
    color-scheme: light;
  }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display",
                 system-ui, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
    min-height: 100dvh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 22px 16px calc(22px + env(safe-area-inset-bottom));
    overflow-x: hidden;
    transition: background 0.45s ease, color 0.45s ease;
  }
  .bg-blobs { position: fixed; inset: 0; overflow: hidden; z-index: 0; pointer-events: none; }
  .blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(72px);
    will-change: transform;
    animation: blobFloat 20s ease-in-out infinite alternate;
  }
  .blob-1 { width: 420px; height: 420px; background: var(--blob-1); top: -140px; left: -110px; }
  .blob-2 { width: 380px; height: 380px; background: var(--blob-2); bottom: -150px; right: -100px; animation-delay: -7s; }
  .blob-3 { width: 300px; height: 300px; background: var(--blob-3); top: 42%; left: 58%; animation-delay: -13s; }
  @keyframes blobFloat {
    from { transform: translate(0, 0) scale(1); }
    to   { transform: translate(56px, 42px) scale(1.14); }
  }
  .card {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 430px;
    background: var(--glass);
    -webkit-backdrop-filter: blur(26px) saturate(170%);
    backdrop-filter: blur(26px) saturate(170%);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-card);
    box-shadow: var(--shadow), inset 0 1px 0 var(--glass-highlight);
    padding: 26px 24px 22px;
    overflow: hidden;
    transition: background 0.45s ease, border-color 0.45s ease;
  }
  .header {
    position: relative;
    text-align: center;
    padding: 10px 6px 4px;
    margin: -6px -6px 14px;
    border-radius: 22px;
    overflow: hidden;
  }
  .header-blob {
    position: absolute;
    border-radius: 50%;
    filter: blur(34px);
    pointer-events: none;
    animation: blobFloat 16s ease-in-out infinite alternate;
  }
  .header-blob-1 { width: 190px; height: 190px; background: var(--blob-1); top: -90px; left: -50px; }
  .header-blob-2 { width: 170px; height: 170px; background: var(--blob-3); top: -70px; right: -45px; animation-delay: -6s; }
  .header-blob-3 { width: 140px; height: 140px; background: var(--blob-2); bottom: -90px; left: 38%; animation-delay: -11s; }
  .thumb-wrap { position: relative; display: inline-block; margin-top: 8px; }
  .thumb {
    width: 104px; height: 104px;
    object-fit: cover;
    display: block;
    border-radius: 42% 58% 63% 37% / 45% 42% 58% 55%;
    border: 2px solid var(--glass-border);
    box-shadow: 0 14px 34px rgba(0, 0, 0, 0.35), inset 0 1px 0 var(--glass-highlight);
    animation: blobMorph 12s ease-in-out infinite alternate;
    background: var(--glass-strong);
  }
  @keyframes blobMorph {
    from { border-radius: 42% 58% 63% 37% / 45% 42% 58% 55%; }
    to   { border-radius: 58% 42% 37% 63% / 42% 58% 45% 55%; }
  }
  h1 {
    position: relative;
    font-size: 27px;
    font-weight: 700;
    letter-spacing: -0.02em;
    margin: 14px 0 4px;
  }
  .sub { position: relative; color: var(--muted); font-size: 14.5px; line-height: 1.45; margin: 0 4px; }
  .theme-toggle {
    position: absolute;
    top: 16px; right: 16px;
    z-index: 3;
    width: 40px; height: 40px;
    border-radius: 50%;
    border: 1px solid var(--glass-border);
    background: var(--glass-strong);
    -webkit-backdrop-filter: blur(14px) saturate(160%);
    backdrop-filter: blur(14px) saturate(160%);
    box-shadow: inset 0 1px 0 var(--glass-highlight);
    color: var(--text);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer;
    transition: transform 0.2s ease, background 0.3s ease;
  }
  .theme-toggle:active { transform: scale(0.92); }
  .theme-toggle svg { width: 19px; height: 19px; }
  .theme-toggle .icon-sun { display: none; }
  html[data-theme="light"] .theme-toggle .icon-sun { display: block; }
  html[data-theme="light"] .theme-toggle .icon-moon { display: none; }
  label { display: block; font-size: 13px; font-weight: 600; color: var(--muted); margin: 2px 2px 7px; }
  input {
    width: 100%;
    padding: 15px 16px;
    border-radius: var(--radius-ctl);
    border: 1px solid var(--glass-border);
    background: var(--input-bg);
    -webkit-backdrop-filter: blur(12px);
    backdrop-filter: blur(12px);
    box-shadow: inset 0 1px 0 var(--glass-highlight);
    color: var(--text);
    font: inherit;
    font-size: 17px;
    letter-spacing: 0.02em;
    margin-bottom: 14px;
    outline: none;
    transition: border-color 0.25s ease, box-shadow 0.25s ease;
  }
  input::placeholder { color: var(--faint); }
  input:focus {
    border-color: var(--accent-1);
    box-shadow: 0 0 0 4px rgba(124, 58, 237, 0.22), inset 0 1px 0 var(--glass-highlight);
  }
  .pair-btn {
    width: 100%;
    padding: 16px;
    border: 0;
    border-radius: var(--radius-ctl);
    background: linear-gradient(135deg, var(--accent-1), var(--accent-2));
    color: #fff;
    font: inherit;
    font-size: 17px;
    font-weight: 600;
    letter-spacing: -0.01em;
    cursor: pointer;
    box-shadow: 0 10px 26px rgba(124, 58, 237, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.35);
    transition: transform 0.15s ease, opacity 0.2s ease, box-shadow 0.2s ease;
  }
  .pair-btn:active { transform: scale(0.98); }
  .pair-btn:disabled { opacity: 0.55; cursor: wait; }
  .code { display: none; text-align: center; margin: 20px 0 4px; }
  .code .value {
    font-size: 36px;
    font-weight: 800;
    letter-spacing: 5px;
    color: var(--code-text);
    background: var(--glass-strong);
    -webkit-backdrop-filter: blur(14px);
    backdrop-filter: blur(14px);
    border: 1.5px dashed var(--accent-1);
    border-radius: 20px;
    padding: 16px 10px 16px 15px;
    box-shadow: inset 0 1px 0 var(--glass-highlight);
    user-select: all;
  }
  .status { text-align: center; font-size: 14px; line-height: 1.5; margin-top: 13px; min-height: 21px; }
  .ok { color: #34c759; } .bad { color: #ff453a; } .wait { color: #ff9f0a; }
  html[data-theme="light"] .ok { color: #248a3d; }
  html[data-theme="light"] .bad { color: #d70015; }
  html[data-theme="light"] .wait { color: #b25e09; }
  ol {
    color: var(--muted);
    font-size: 14px;
    line-height: 1.75;
    padding-left: 21px;
    margin: 16px 2px 0;
  }
  ol b { color: var(--text); font-weight: 600; }
  .credit-under-steps {
    text-align: center;
    color: var(--faint);
    font-size: 12px;
    margin-top: 14px;
  }
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
    margin-top: 18px;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 9px 14px;
    border-radius: 999px;
    background: var(--glass-strong);
    -webkit-backdrop-filter: blur(14px) saturate(160%);
    backdrop-filter: blur(14px) saturate(160%);
    border: 1px solid var(--glass-border);
    box-shadow: inset 0 1px 0 var(--glass-highlight);
    color: var(--text);
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
    transition: transform 0.15s ease, background 0.25s ease;
  }
  .pill:active { transform: scale(0.96); }
  .pill .dot { width: 8px; height: 8px; border-radius: 50%; flex: none; }
  .pill svg { width: 12px; height: 12px; opacity: 0.65; flex: none; }
  .footer {
    margin-top: 20px;
    padding-top: 16px;
    border-top: 1px solid var(--glass-border);
    text-align: center;
    font-size: 12.5px;
    line-height: 1.75;
    color: var(--muted);
  }
  .footer .owner { font-size: 13.5px; color: var(--text); font-weight: 600; }
  .footer a { color: var(--code-text); text-decoration: none; font-weight: 600; }
  .footer .free { color: var(--faint); font-size: 11.5px; }
  @media (prefers-reduced-motion: reduce) {
    .blob, .header-blob, .thumb { animation: none; }
    body, .card, .pair-btn, .pill, .theme-toggle { transition: none; }
  }
  @media (max-width: 380px) {
    .card { padding: 22px 18px 18px; }
    h1 { font-size: 24px; }
    .code .value { font-size: 30px; letter-spacing: 4px; }
  }
</style>
</head>
<body data-credit="Sung Jinwoo MD by ❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥 — DARK KNIFE TEAM — free share, do not sell, keep credits">
<div class="bg-blobs" aria-hidden="true">
  <div class="blob blob-1"></div>
  <div class="blob blob-2"></div>
  <div class="blob blob-3"></div>
</div>
<main class="card">
  <button class="theme-toggle" id="themeToggle" type="button" aria-label="Toggle dark / light theme" title="Toggle theme">
    <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
    <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
  </button>
  <header class="header">
    <div class="header-blob header-blob-1" aria-hidden="true"></div>
    <div class="header-blob header-blob-2" aria-hidden="true"></div>
    <div class="header-blob header-blob-3" aria-hidden="true"></div>
    <div class="thumb-wrap">
      <img class="thumb" src="https://files.catbox.moe/a7xhb5.png"
           alt="Sung Jinwoo MD — bot picture (by DARK KNIFE TEAM)"
           title="Sung Jinwoo MD — by ❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥 • DARK KNIFE TEAM"
           width="104" height="104">
    </div>
    <h1>${name}</h1>
    <p class="sub">Pair your WhatsApp number to get your own bot session.</p>
  </header>
  <label for="number">WhatsApp number (with country code)</label>
  <input id="number" type="tel" inputmode="numeric" placeholder="88017XXXXXXXX" autocomplete="tel">
  <button class="pair-btn" id="btn" type="button" onclick="getCode()">Get pairing code</button>
  <div class="code" id="codeBox"><div class="value" id="codeValue"></div></div>
  <div class="status" id="status" role="status" aria-live="polite"></div>
  <ol>
    <li>Enter your WhatsApp number above and tap <b>Get pairing code</b>.</li>
    <li>Open WhatsApp on that number.</li>
    <li>Go to <b>Linked devices → Link a device</b>.</li>
    <li>Choose <b>"Link with phone number instead"</b> and enter the code.</li>
    <li>The code is valid for about 2.5 minutes. If you get a newer code, use the newest one only.</li>
  </ol>
  <div class="credit-under-steps">⚔️ Sung Jinwoo MD — a free share by DARK KNIFE TEAM</div>
  <nav class="links" aria-label="Official links">
    <a class="pill" href="https://gojoxkaguya-pairing.vercel.app/" target="_blank" rel="noopener">
      <span class="dot" style="background:#7c3aed"></span>GojoXkaguya Pairing Portal
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>
    </a>
    <a class="pill" href="https://gojoxkaguya-mini.vercel.app/" target="_blank" rel="noopener">
      <span class="dot" style="background:#2563eb"></span>Mini Pairing Portal
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>
    </a>
    <a class="pill" href="https://whatsapp.com/channel/0029VbD12tM4tRrsZRGbyF3p" target="_blank" rel="noopener">
      <span class="dot" style="background:#25d366"></span>DARK KNIFE TEAM Channel
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>
    </a>
  </nav>
  <footer class="footer">
    <div class="owner">👑 ❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥</div>
    <div>Sung Jinwoo MD by <a href="https://whatsapp.com/channel/0029VbD12tM4tRrsZRGbyF3p" target="_blank" rel="noopener">DARK KNIFE TEAM</a></div>
    <div class="free">Free share for channel members — do not sell • keep the credits • Arise, Shadow Monarch ⚔️</div>
  </footer>
</main>
<noscript><p style="position:relative;z-index:1;text-align:center">Sung Jinwoo MD pairing needs JavaScript enabled. By DARK KNIFE TEAM — https://whatsapp.com/channel/0029VbD12tM4tRrsZRGbyF3p</p></noscript>
<script>
/* Sung Jinwoo MD — web pairing • Owner: ❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥 • DARK KNIFE TEAM
   Channel: https://whatsapp.com/channel/0029VbD12tM4tRrsZRGbyF3p — free share, keep the credits. */
console.log('%c⚔️ Sung Jinwoo MD %c— by ❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥 • DARK KNIFE TEAM\n%cChannel: https://whatsapp.com/channel/0029VbD12tM4tRrsZRGbyF3p • Free share — do not sell, keep the credits.',
  'font-size:16px;font-weight:800;color:#a78bfa', 'font-size:13px;color:#888', 'font-size:12px;color:#888');
document.getElementById('themeToggle').addEventListener('click', function () {
  var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('sjw-theme', next); } catch (e) { /* private mode */ }
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', next === 'light' ? '#e8eaf4' : '#0b0b18');
});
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
