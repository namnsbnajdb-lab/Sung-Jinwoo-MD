<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&height=180&section=header&text=Sung%20Jinwoo%20MD&fontSize=42&fontColor=ffffff" alt="Sung Jinwoo MD" />

<p align="center">
  <img src="https://files.catbox.moe/a7xhb5.png" width="600" alt="Sung Jinwoo MD — bot banner" />
</p>

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=22&pause=1000&color=7C3AED&center=true&vCenter=true&width=600&lines=Sung+Jinwoo+MD;300+Powerful+Commands;WhatsApp+Bot+%E2%80%A2+Telegram+Pairing;Arise%2C+Shadow+Monarch" alt="Typing animation: Sung Jinwoo MD — 300 Powerful Commands — WhatsApp Bot • Telegram Pairing — Arise, Shadow Monarch" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node-%3E%3D20-339933?logo=node.js&logoColor=white" alt="Node >= 20" />
  <img src="https://img.shields.io/badge/Baileys-WhatsApp-25D366?logo=whatsapp&logoColor=white" alt="Baileys WhatsApp" />
  <img src="https://img.shields.io/badge/Commands-300-7C3AED" alt="300 commands" />
  <img src="https://img.shields.io/badge/Platform-WhatsApp-25D366" alt="Platform: WhatsApp" />
  <img src="https://img.shields.io/badge/Telegram-Pairing-26A5E4?logo=telegram&logoColor=white" alt="Telegram pairing" />
  <img src="https://img.shields.io/badge/Version-2.0.0-7C3AED" alt="Version 2.0.0" />
</p>

---

## ⚡ About

**Sung Jinwoo MD** is a WhatsApp bot with **300 commands** — group tools, fun, downloads, stickers, protection, automation, and more — with pairing over WhatsApp *and* Telegram.

> 👑 *Arise, Shadow Monarch.*

This is a limited Mini version shared with channel members. It is **not** the full bot.

---

## ✨ Features

| Area | What you get |
| --- | --- |
| 🎬 Menu media | Video menu header + audio after the menu + bot image |
| 🎮 Commands | 300 commands across 15 categories |
| 👥 Group admin | Add / kick / promote / demote, tag all, group info, welcome & goodbye |
| 😄 Fun | 8ball, jokes, truth & dare, ship, trivia, anime, memes and more |
| 📥 Downloads | YouTube, TikTok, Instagram, Facebook, Pinterest and more |
| 🎨 Stickers | Sticker maker, crop, steal, to-image / to-video and more |
| 🛡️ Protection | Anti-link, anti-badword, anti-spam, anti-delete, anti-view-once |
| ⚙️ Auto features | Auto-read, auto-react, auto-reply, always-online, status view / like |
| 📢 Channel | Channel follow, channel react, follow-all |
| 📲 Pairing | WhatsApp pairing code + public Telegram `/pair` bot + web pairing page & site |

---

## 🚀 Deploy / Install

**Requirements:** Node.js **20+**.

```bash
npm install
node index.js
```

Then pair your WhatsApp number from the terminal — see [Pairing](#-pairing) below.

> ☁️ **Hosting:** deploy on any Node host (for example Railway), set `TELEGRAM_BOT_TOKEN` in the host's Variables if you want Telegram pairing, then redeploy. No session files or credentials are included — pair fresh after every fresh install.

---

## 📲 Pairing

### WhatsApp pairing

1. Start the bot with `node index.js`.
2. Enter the pairing code shown in the terminal on your phone: **WhatsApp → Linked devices → Link a device → Link with phone number instead.**
3. Or, from the bot account, use `.pair <number>`.

### Telegram pairing

Anyone can get a pairing code from the Telegram bot — no terminal needed.

<details>
<summary><b>🔹 Set up Telegram pairing (click to expand)</b></summary>

1. In Telegram, talk to [@BotFather](https://t.me/BotFather), send `/newbot`, follow the steps, and copy the bot token it gives you.
2. On your host (for example Railway → Variables), set one environment variable:
   - `TELEGRAM_BOT_TOKEN` = the token from BotFather
3. Redeploy.
4. Anyone can now open your Telegram bot and send:

```
/pair 88017XXXXXXXX
```

The bot replies with a pairing code (valid ~2.5 minutes). Enter it in WhatsApp on that number: **Linked devices → Link a device → Link with phone number instead.**

`/start` shows the same help. Codes are only given in a private chat with the bot — asking in a group just gets a "message me privately" reply.

**Limits:** 3 `/pair` requests per Telegram chat per 10 minutes, and at most 8 pairing requests in progress at once (same as the WhatsApp `.pair` command).

> 🔐 **Never put the token in `config.js` or any file in this repo.** This repo is public — a token in a file would let anyone control your Telegram bot. Environment variable only, on the host. If the token is not set, Telegram pairing is simply disabled and WhatsApp pairing (console code + `.pair`) works exactly as before. See `.env.example`.

</details>

---

## 🌐 Web pairing

The bot serves its own pairing page and API — no terminal or Telegram needed.

- **Built-in page:** open your deployed bot's public URL in a browser
  (for example `https://your-bot.up.railway.app`). Enter a WhatsApp
  number, get a pairing code, and the page shows "Connected" when
  pairing succeeds.
- **Port:** the pairing server listens on the `PORT` environment
  variable (default `3000`). Most hosts (Railway, Render, etc.) set
  `PORT` for you — if yours does not, set `PORT` in the host's
  Variables and redeploy.
- **API:** `POST /api/pair` with `{ "number": "88017XXXXXXXX" }`
  returns `{ ok, code }`; `GET /api/status?number=...` returns
  `{ ok, paired }`. CORS is open, so a separately hosted site can
  call it.
- **Separate pairing website:** `web-pairing-site.zip` is included in
  this zip. Unzip it, set the one `BOT_API_URL` line in `index.html`
  to your bot's public URL, and deploy the folder on Vercel (or
  Netlify / GitHub Pages) — exact steps are in the site's own
  `README.md`. After that it connects to your bot automatically.

Limits: 5 pairing requests per IP per 10 minutes, and at most 8
pairing requests in progress at once.

---

## 🎮 Commands

**300 commands.** Run `.menu` in WhatsApp to see them all, or `.menu <category>` for one category — for example `.menu sticker`.

<details>
<summary><b>🔹 Command categories (click to expand)</b></summary>

- **MAIN** — menu, owner, alive, ping
- **PERSONAL** — profile, AFK, auto-reply, personal tools
- **GROUP** — group admin, tag, welcome, rules, group info
- **SETTINGS** — bot name, footer, image, menu style
- **DOWNLOAD** — downloaders for video / audio / social links
- **STICKER** — sticker maker, crop, steal, conversions
- **FORWARD** — forward, broadcast, send
- **CHANNEL** — channel follow, channel react, follow-all
- **TOOLS** — converters, calculators, text tools, media tools
- **WEB** — web info, screenshots, short links
- **INTERNET** — facts, weather, crypto, country, prayer times
- **FUN** — games, jokes, fun replies
- **PROTECTION** — anti-link, anti-badword, anti-spam, anti-delete
- **AUTO** — auto-read, auto-react, auto-typing, always-online
- **OWNER** — owner-only controls

</details>

---

## 🎬 Menu Media

The `.menu` header plays as video, then the list, then the audio — all wired in `config.js` as `MENU_VIDEO_URL` / `MENU_AUDIO_URL` (plain constants, no env read).

- 🎥 **Menu video:** https://files.catbox.moe/yzwxas.mp4
- 🔊 **Menu audio:** https://files.catbox.moe/wciclf.mp3
- 🖼️ **Bot image:** https://files.catbox.moe/a7xhb5.png

The owner can change the bot picture with `.setimage <link>`, the bot name with `.setname`, and the footer with `.setfooter`.

---

## 👑 Credits

| | |
| --- | --- |
| **Owner** | ❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥 |
| **Team** | DARK KNIFE TEAM |
| **Channel** | https://whatsapp.com/channel/0029VbD12tM4tRrsZRGbyF3p |
| **GojoXkaguya Pairing Portal** | https://gojoxkaguya-pairing.vercel.app/ |
| **Mini Pairing Portal** | https://gojoxkaguya-mini.vercel.app/ |
| **Bot** | Sung Jinwoo MD v2.0.0 |

This is a **free share** for DARK KNIFE TEAM channel members.
**Do not sell it, and do not remove the credits** — if you share it
further, share it with the owner name, team branding and channel
link kept. Full credits: [CREDITS.md](CREDITS.md).

> Built-in branding — the bot name, owner branding and channel follow are part of how the bot starts and serves its menu. **Do not remove or change them.** If the branding is tampered with, the bot will refuse commands.

---

## ⚠️ Notes

- 📦 No session files, credentials or `.env` are included. Pair fresh.
- 🔐 `TELEGRAM_BOT_TOKEN` is env-only — never in a file.
- 🧩 300 commands, Node 20+, `npm install` then `node index.js`.
- 💬 Pairing codes are valid ~2.5 minutes — enter them quickly in WhatsApp.

---

<p align="center"><b>⚔️ Sung Jinwoo MD — by ❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥 • DARK KNIFE TEAM 👑</b></p>
<p align="center">📢 <a href="https://whatsapp.com/channel/0029VbD12tM4tRrsZRGbyF3p">DARK KNIFE TEAM channel</a> • 🔗 <a href="https://gojoxkaguya-pairing.vercel.app/">GojoXkaguya Pairing Portal</a> • 🔗 <a href="https://gojoxkaguya-mini.vercel.app/">Mini Pairing Portal</a></p>
<p align="center"><i>Free share — do not sell, keep the credits. Arise, Shadow Monarch.</i></p>
