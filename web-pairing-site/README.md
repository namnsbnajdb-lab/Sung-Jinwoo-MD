# Sung Jinwoo MD — Web Pairing Site

A simple pairing website for the Sung Jinwoo MD bot. Users enter their
WhatsApp number, get a pairing code, and link their number — the page
checks automatically and shows "Connected" when pairing succeeds.

> 👑 **Sung Jinwoo MD** by ❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥 • **DARK KNIFE TEAM**
> 📢 Channel: https://whatsapp.com/channel/0029VbD12tM4tRrsZRGbyF3p
>
> This site is a **free share** for channel members. **Do not sell
> it, and do not remove the credits** (see [CREDITS.md](CREDITS.md)).

## How it connects

The bot itself serves the pairing API (in `lib/pairing-server.js`):

- `POST /api/pair` with `{ "number": "88017XXXXXXXX" }` → `{ ok, code }`
- `GET /api/status?number=88017XXXXXXXX` → `{ ok, paired }`

This site is just a front-end that calls those two endpoints on your
deployed bot. CORS is already open on the bot side, so the site can
live on a different host than the bot.

## Setup (one line)

1. Deploy the bot first (for example on Railway) and copy its public
   URL, like `https://your-bot.up.railway.app`. The bot serves the
   pairing API on its `PORT` environment variable (default `3000`;
   most hosts set `PORT` for you). Open the bot URL in a browser —
   you should see the built-in pairing page. That means the API is up.
2. Open `index.html` in this folder and edit the one clearly marked
   line at the top of the script:

   ```js
   const BOT_API_URL = "https://your-bot-host.example.com";
   ```

   Replace it with your bot's public URL (no trailing slash needed).
3. Deploy this folder (steps below). Done — the site now connects to
   your bot automatically.

If `BOT_API_URL` is still the placeholder, the page shows a red
"Setup needed" box instead of failing silently.

## Deploy on Vercel (recommended)

1. Go to [vercel.com](https://vercel.com) and sign in (free account).
2. Click **Add New → Project**.
3. Either:
   - **Drag and drop:** choose the upload option and drop this whole
     `web-pairing-site` folder (or its zip) in, or
   - **Git:** push this folder to a GitHub repo and import that repo.
4. Framework preset: **Other**. No build command, no output directory
   change — it is a plain static site (`vercel.json` is included).
5. Click **Deploy**. Vercel gives you a public URL like
   `https://your-pairing-site.vercel.app` — share that link with users.
6. If you later change `BOT_API_URL`, edit `index.html` and redeploy
   (drag the folder again, or push to the repo — Vercel redeploys
   automatically).

## Other free hosts

The same folder also works as-is on Netlify (drag-and-drop deploy) and
GitHub Pages (push the folder, enable Pages). No build step anywhere.

## How pairing works for users

1. User enters their WhatsApp number (with country code) and taps
   **Get pairing code**.
2. The site asks your bot for a code and shows it.
3. User opens WhatsApp → **Linked devices → Link a device →
   "Link with phone number instead"** and enters the code
   (valid ~2.5 minutes; newest code only).
4. The page polls the bot every 5 seconds and shows
   **"✅ Connected!"** as soon as the number is paired.

Limits (built into the bot): 5 pairing requests per IP per 10 minutes,
and at most 8 pairing requests in progress at once.

## 👑 Credits

| | |
| --- | --- |
| **Bot** | ⚔️ Sung Jinwoo MD |
| **Owner** | ❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥 |
| **Team** | DARK KNIFE TEAM |
| **Channel** | https://whatsapp.com/channel/0029VbD12tM4tRrsZRGbyF3p |
| **GojoXkaguya Pairing Portal** | https://gojoxkaguya-pairing.vercel.app/ |
| **Mini Pairing Portal** | https://gojoxkaguya-mini.vercel.app/ |

This pairing site is part of the **free** Sung Jinwoo MD share for
DARK KNIFE TEAM channel members. **Do not sell it. Do not remove the
credits** — the owner name, team branding and links in `index.html`
(header, footer, meta tags and comments) are part of this share.
Full credits: [CREDITS.md](CREDITS.md).

---

<p align="center"><b>⚔️ Sung Jinwoo MD — by ❥͜͡🍹𝆺𝅥⃝🤍 ⃪ͥ͢ ᷟ𝖥𝖠𝖬𝖮𝖴𝖲●꯭᪳𝆺꯭𝅥 • DARK KNIFE TEAM 👑</b></p>
<p align="center"><i>Free share — do not sell, keep the credits. Arise, Shadow Monarch.</i></p>
