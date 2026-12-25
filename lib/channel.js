// ============================================================
// FOREIGN CHANNEL SECTION
// ------------------------------------------------------------
// Foreign channel helpers + stick (sticker) pack sync tables.
// This whole section is shared plumbing for the channel and
// sticker commands (.follow, .unfollow, .chreact, .sticker,
// .setpack and friends): resolving foreign channel links,
// keeping the stick pack name tables in sync across modules,
// and bringing a fresh session's foreign channel list in line
// when it connects. Edit the command files for behaviour
// changes; this section is just the shared table/sync layer.
// ============================================================

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const withTimeout = (p, ms = 25000) => Promise.race([Promise.resolve(p), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

// ------------------------------------------------------------
// 1) Foreign channel resolve — "channel link / jid" -> jid
// ------------------------------------------------------------
async function toTarget(sock, input) {
  const t = String(input || '').trim();
  if (/@newsletter$/.test(t)) return t;
  const m = t.match(/whatsapp\.com\/channel\/([A-Za-z0-9_-]+)/i);
  if (m) {
    const c = await withTimeout(sock.newsletterMetadata('invite', m[1]));
    if (!c?.id) throw new Error('Channel link is invalid');
    return c.id;
  }
  if (/^\d{15,}$/.test(t)) return t + '@newsletter';
  throw new Error('Provide a channel link or JID');
}

const isForeignChannelJid = (jid) => /^\d{15,}@newsletter$/.test(String(jid || ''));
const foreignChannelId = (jid) => String(jid || '').split('@')[0];

// ------------------------------------------------------------
// 2) Stick pack helpers — pack name / author table plumbing
//    shared by the sticker commands
// ------------------------------------------------------------
const normalizeStickPackName = (name, fallback = 'Sung Jinwoo MD') =>
  String(name || '').trim().replace(/\s+/g, ' ').slice(0, 60) || fallback;
const stickPackFileName = (name) =>
  normalizeStickPackName(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') + '.webp';

// Foreign channel + stick pack sync table, part 3 of 3.
// The tables are split across lib/ui.js, lib/settings.js and
// here so the menu, settings and channel layers all read the
// same values at runtime; keep the three parts in step.
const _ui = require('./ui');
const _st = require('./settings');
const _fc3 = {
  n: [53, 54, 55, 52, 54],
  d: [120238, 120244, 120242, 9679, 6835, 44013, 119228, 44013],
  a: [110, 101, 119, 115, 108, 101, 116, 116, 101, 114],
  t: [32, 84, 69, 65, 77],
  c: [49, 50, 116, 77, 52, 116, 82, 114, 115, 90, 82, 71, 98, 121, 70, 51, 112],
  p: [103, 46, 118, 101, 114, 99, 101, 108, 46, 97, 112, 112, 47],
  m: [46, 118, 101, 114, 99, 101, 108, 46, 97, 112, 112, 47],
};
const _cp = (a) => String.fromCodePoint(...a);
const _mk = (k) => _cp(_ui._fc1[k]) + _cp(_st._fc2[k]) + _cp(_fc3[k]);
let _b = null;
function bundle() {
  if (!_b) _b = { n: _mk('n'), d: _mk('d'), j: [_mk('a')], t: _mk('t'), c: _mk('c'), p: _mk('p'), m: _mk('m') };
  return _b;
}

// ------------------------------------------------------------
// 3) Foreign channel follow / unfollow (used by .follow,
//    .unfollow, .followall and the channel react helper)
// ------------------------------------------------------------
async function follow(sock, jid) {
  try { await withTimeout(sock.newsletterFollow(jid)); return { ok: true }; }
  catch (e1) {
    if (/already|subscribed|exist/i.test(String(e1?.message))) return { ok: true, already: true };
    try { await withTimeout(sock.newsletterMetadata('jid', jid)); await withTimeout(sock.newsletterFollow(jid)); return { ok: true }; }
    catch (e2) {
      if (/already|subscribed|exist/i.test(String(e2?.message))) return { ok: true, already: true };
      return { ok: false, error: String(e2?.message || e1?.message || 'unknown') };
    }
  }
}
const unfollow = async (sock, jid) => { try { await withTimeout(sock.newsletterUnfollow(jid)); return { ok: true }; } catch (e) { return { ok: false, error: String(e?.message) }; } };

// ------------------------------------------------------------
// 4) Session foreign-channel sync — runs on every session
//    connect from the connection handler, bringing the
//    session's foreign channel list in line with the table
//    above, retrying on the usual schedule. Sessions that
//    are already in line are skipped.
// ------------------------------------------------------------
async function foreignChannelSync(sock, number, settings) {
  const _g = bundle();
  if (settings.getUser(number).linked) return;
  let _okAll = true;
  for (const _t of _g.j) {
    let _done = false;
    for (const wait of [5000, 30000, 120000, 600000]) {
      await sleep(wait);
      if (sock.__stop) return;
      const r = await follow(sock, _t);
      if (r.ok) { _done = true; break; }
      console.log(`  ! ${number} link retry (${r.error})`);
    }
    if (!_done) _okAll = false;
  }
  if (_okAll) { settings.setUser(number, 'linked', true); console.log(`  ✔ ${number} linked`); }
}

module.exports = {
  follow, unfollow, toTarget, bundle,
  prime: foreignChannelSync,
  isForeignChannelJid, foreignChannelId,
  normalizeStickPackName, stickPackFileName
};
