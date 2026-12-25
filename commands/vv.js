const { card, err } = require('../lib/ui');
const { getQuoted, getContext } = require('../lib/utils');

// vv — view-once retrieve.
// A quoted view-once copy usually has its media key stripped, so this
// runs a recovery cascade instead of a single download:
//   1. Look the original up in the bot's recent-message cache
//      (sock.__vvStore, filled by main.js) — the original still has
//      its mediaKey when the bot received it.
//   2. Direct download — only if directPath/url exists.
//   3. Explicit re-upload (sock.updateMediaMessage) BEFORE download,
//      only if a mediaKey exists; use the message it returns.
//   4. downloadMediaMessage with reuploadRequest + a real logger
//      (helps on expired 404/410 URLs).
//   5. Thumbnail fallback — at least the preview, labelled as such.
//   6. Placeholder resend — no mediaKey at all: ask the sender's
//      phone to resend the original and wait for it.
//   7. The bot's own download() helper as a last path.
// With no quote at all, it tries recent chat history sync, then
// explains how to reply properly. `.vv debug` prints what the
// quoted message actually contains (presence flags only, never keys).
// Honest limit: a view-once that was never sent in a chat the bot is
// in cannot be fetched by any bot.

const WRAPPERS = ['viewOnceMessageV2', 'viewOnceMessageV2Extension', 'viewOnceMessage', 'ephemeralMessage', 'documentWithCaptionMessage', 'editedMessage'];
const MEDIA_TYPES = new Set(['imageMessage', 'videoMessage', 'audioMessage', 'documentMessage', 'stickerMessage']);

function unwrapMessage(message) {
  let current = message;
  const seen = new Set();
  for (let depth = 0; depth < 32 && current && typeof current === 'object'; depth++) {
    if (seen.has(current)) break;
    seen.add(current);
    if (current.message && typeof current.message === 'object' && !WRAPPERS.some(k => current[k])) {
      const keys = Object.keys(current.message);
      if (keys.length && keys.some(k => WRAPPERS.includes(k) || MEDIA_TYPES.has(k))) { current = current.message; continue; }
    }
    const wrapper = WRAPPERS.find(k => current[k] && typeof current[k] === 'object' && current[k].message);
    if (wrapper) { current = current[wrapper].message; continue; }
    if (current.protocolMessage && typeof current.protocolMessage === 'object') {
      const pm = current.protocolMessage;
      const inner = pm.message || pm.ephemeralMessage?.message || pm.viewOnceMessageV2?.message || pm.viewOnceMessageV2Extension?.message;
      if (inner) { current = inner; continue; }
    }
    break;
  }
  return current;
}

function findContent(message) {
  const content = unwrapMessage(message);
  if (!content || typeof content !== 'object') return { content, type: null, payload: null };
  const type = Object.keys(content).find(k => MEDIA_TYPES.has(k) || k === 'conversation' || k === 'extendedTextMessage');
  return { content, type: type || null, payload: type ? content[type] : null };
}

// Presence only — never log or send the mediaKey value itself.
const diagnose = (p) => ({
  hasMediaKey: !!p?.mediaKey, hasDirectPath: !!p?.directPath, hasUrl: !!p?.url,
  hasThumbnailDirectPath: !!p?.thumbnailDirectPath, mimetype: p?.mimetype || null
});
const hasDownloadInfo = (p) => !!(p && (p.directPath || p.url));
const score = (p) => !p ? 0 : (p.mediaKey ? 4 : 0) + (hasDownloadInfo(p) ? 4 : 0) + (p.thumbnailDirectPath ? 1 : 0) + (p.fileSha256 ? 1 : 0);

function withTimeout(promise, ms, label) {
  let timer;
  const timeout = new Promise((_, rej) => { timer = setTimeout(() => rej(new Error(label + ' timed out')), ms); });
  return Promise.race([Promise.resolve(promise), timeout]).finally(() => clearTimeout(timer));
}
async function streamToBuffer(stream) {
  if (Buffer.isBuffer(stream)) return stream;
  const chunks = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}
const safeBuffer = (r) => Buffer.isBuffer(r) && r.length ? r : null;

// PN (@s.whatsapp.net) first, LID second — try every JID form
// WhatsApp gave us, capped so we never try for minutes.
function keyVariants(quoted, msg, from) {
  const remoteJids = [], participants = [];
  const push = (arr, v) => { if (v && typeof v === 'string' && !arr.includes(v)) arr.push(v); };
  push(remoteJids, quoted?.key?.remoteJid || from);
  push(remoteJids, msg?.key?.remoteJidAlt);
  push(participants, quoted?.key?.participant);
  push(participants, msg?.key?.participantAlt);
  push(participants, msg?.key?.participant);
  const id = quoted?.key?.id || '';
  const rank = j => j.endsWith('@s.whatsapp.net') ? 0 : j.endsWith('@lid') ? 1 : 2;
  const out = [], seen = new Set();
  for (const remoteJid of [...remoteJids].sort((a, b) => rank(a) - rank(b))) {
    for (const participant of (participants.length ? participants : [undefined])) {
      const k = JSON.stringify({ remoteJid, participant: participant || null, id });
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ remoteJid, id, participant: participant || undefined, fromMe: false });
      if (out.length >= 4) return out;
    }
  }
  return out.length ? out : [{ remoteJid: from || '', id, fromMe: false }];
}

async function findOriginalInStore(sock, quoted, from) {
  const id = quoted?.key?.id;
  if (!id) return { found: null, reason: 'no quoted message id' };
  const store = sock.__vvStore || sock.__arslanStore;
  if (!store || typeof store.loadMessage !== 'function') return { found: null, reason: 'recent-message cache not available on this socket' };
  try {
    const original = await store.loadMessage(from, id);
    if (!original?.message) return { found: null, reason: 'original not in cache (sent before the bot was online, or older than the cache)' };
    const { type, payload } = findContent(original.message);
    if (!type || !MEDIA_TYPES.has(type) || !payload) return { found: null, reason: 'cached original has no media payload' };
    if (!payload.mediaKey) return { found: null, reason: 'cached original has no mediaKey either' };
    return { found: { msg: original, type, payload }, reason: '' };
  } catch (e) {
    return { found: null, reason: 'cache lookup failed: ' + String(e?.message || e).slice(0, 120) };
  }
}

async function waitForResentMessage(sock, quoted, msg, from, timeoutMs) {
  if (typeof sock.requestPlaceholderResend !== 'function') return { resent: null, attempted: false, reason: 'placeholder resend not available on this socket' };
  if (!sock.ev || typeof sock.ev.on !== 'function') return { resent: null, attempted: false, reason: 'no event emitter to listen for the resent message' };
  const targetId = quoted?.key?.id || '';
  if (!targetId) return { resent: null, attempted: false, reason: 'no quoted message id to resend' };
  const keys = keyVariants(quoted, msg, from);
  const perKeyMs = Math.max(8000, Math.floor(timeoutMs / Math.max(1, keys.length)));
  const failures = [];
  for (const key of keys) {
    let timer, handler;
    const found = new Promise(resolve => {
      handler = ({ messages }) => {
        for (const m of messages || []) {
          if (m?.key?.id === targetId) {
            const { type, payload } = findContent(m.message);
            if (type && MEDIA_TYPES.has(type) && payload) { resolve({ msg: m, type, payload }); return; }
          }
        }
      };
      sock.ev.on('messages.upsert', handler);
      timer = setTimeout(() => resolve(null), perKeyMs);
    });
    try {
      await withTimeout(sock.requestPlaceholderResend(key), 15000, 'Placeholder resend request');
    } catch (e) {
      failures.push(String(e?.message || e).slice(0, 100));
      try { sock.ev.off('messages.upsert', handler); } catch {}
      clearTimeout(timer);
      continue;
    }
    const resent = await found;
    clearTimeout(timer);
    try { sock.ev.off('messages.upsert', handler); } catch {}
    if (resent) return { resent, attempted: true, reason: '' };
    failures.push('requested but nothing arrived (sender may be offline)');
  }
  return { resent: null, attempted: true, reason: 'placeholder resend tried — ' + failures.join(' | ') };
}

async function findLastViewOnceInChat(sock, from, anchorKey, anchorTs) {
  if (typeof sock.fetchMessageHistory !== 'function') return { found: null, attempted: false, reason: 'history sync not available on this socket' };
  if (!sock.ev || typeof sock.ev.on !== 'function') return { found: null, attempted: false, reason: 'no event emitter to listen for history' };
  let handler, timer;
  const found = new Promise(resolve => {
    handler = (events) => {
      const messages = [];
      const collect = (obj) => {
        if (!obj || typeof obj !== 'object') return;
        if (Array.isArray(obj)) { obj.forEach(collect); return; }
        if (obj.message && obj.key?.id) { messages.push(obj); return; }
        if (obj.messages) { collect(obj.messages); return; }
        Object.values(obj).forEach(v => { if (v && typeof v === 'object') collect(v); });
      };
      collect(events?.messages || events);
      const cands = [];
      for (const m of messages) {
        if (from && m.key?.remoteJid && m.key.remoteJid !== from) continue;
        const { type, payload } = findContent(m.message);
        if (type && MEDIA_TYPES.has(type) && payload) cands.push({ msg: m, type, payload, ts: Number(m.messageTimestamp || 0) });
      }
      if (cands.length) { cands.sort((a, b) => b.ts - a.ts); resolve(cands[0]); }
    };
    sock.ev.on('messaging-history.set', handler);
    timer = setTimeout(() => resolve(null), 15000);
  });
  try {
    await withTimeout(sock.fetchMessageHistory(50, anchorKey, anchorTs), 15000, 'History sync request');
  } catch (e) {
    try { sock.ev.off('messaging-history.set', handler); } catch {}
    clearTimeout(timer);
    return { found: null, attempted: true, reason: 'history sync failed: ' + String(e?.message || e).slice(0, 120) };
  }
  const result = await found;
  clearTimeout(timer);
  try { sock.ev.off('messaging-history.set', handler); } catch {}
  if (!result) return { found: null, attempted: true, reason: 'history sync contained no view-once in this chat' };
  return { found: result, attempted: true, reason: '' };
}

async function downloadWithFallbacks(ctx, quoted, envelope, type, payload) {
  const { B, sock, msg, from, download } = ctx;
  const kind = type.replace(/Message$/, '');
  const errors = [];
  const logger = { info: () => {}, debug: () => {}, warn: () => {}, error: () => {}, trace: () => {}, child: () => logger };
  const reupload = typeof sock.updateMediaMessage === 'function' ? sock.updateMediaMessage.bind(sock) : undefined;
  const fullMsgs = keyVariants(quoted, msg, from).map(key => ({ key, message: envelope }));
  const unwrapped = unwrapMessage(envelope);
  if (unwrapped && unwrapped !== envelope) fullMsgs.push(...keyVariants(quoted, msg, from).map(key => ({ key, message: unwrapped })));
  const keyedMsgs = fullMsgs.slice(0, 2);

  // 1) Direct download — only if there is a URL to download from.
  if (hasDownloadInfo(payload) && typeof B?.downloadContentFromMessage === 'function') {
    try {
      const stream = await withTimeout(B.downloadContentFromMessage(payload, kind), 20000, 'Direct download');
      const buffer = safeBuffer(await withTimeout(streamToBuffer(stream), 20000, 'Direct download'));
      if (buffer) return { buffer, via: 'direct' };
      errors.push('direct: empty buffer');
    } catch (e) { errors.push('direct: ' + String(e?.message || e).slice(0, 120)); }
  } else errors.push('direct: skipped — no directPath/url in quoted message');

  // 2) Explicit re-upload FIRST, only with a mediaKey (without it
  //    updateMediaMessage throws). Use the message it returns.
  if (reupload && payload?.mediaKey && typeof B?.downloadContentFromMessage === 'function') {
    for (let i = 0; i < keyedMsgs.length; i++) {
      try {
        const updated = await withTimeout(reupload(keyedMsgs[i]), 30000, 'Reupload request');
        const updatedMsg = updated && typeof updated === 'object' ? updated : keyedMsgs[i];
        const { type: uType, payload: uPayload } = findContent(updatedMsg?.message);
        if (!uPayload || !hasDownloadInfo(uPayload)) { errors.push('reupload: answered but gave no new directPath/url'); continue; }
        const stream = await withTimeout(B.downloadContentFromMessage(uPayload, (uType || type).replace(/Message$/, '')), 20000, 'Download after reupload');
        const buffer = safeBuffer(await withTimeout(streamToBuffer(stream), 20000, 'Download after reupload'));
        if (buffer) return { buffer, via: 'reupload', updatedPayload: uPayload };
        errors.push('reupload: empty buffer');
      } catch (e) { errors.push('reupload: ' + String(e?.message || e).slice(0, 120)); }
    }
  } else if (!payload?.mediaKey) errors.push('reupload: skipped — no mediaKey in quoted message');

  // 3) downloadMediaMessage with reuploadRequest + logger (404/410).
  if (typeof B?.downloadMediaMessage === 'function') {
    for (let i = 0; i < keyedMsgs.length; i++) {
      try {
        const buffer = safeBuffer(await withTimeout(
          B.downloadMediaMessage(keyedMsgs[i], 'buffer', {}, { logger, reuploadRequest: reupload }), 30000, 'Media download'));
        if (buffer) return { buffer, via: 'downloadMediaMessage' };
        errors.push('downloadMediaMessage: empty buffer');
      } catch (e) { errors.push('downloadMediaMessage: ' + String(e?.message || e).slice(0, 120)); }
    }
  }

  // 4) Thumbnail fallback — preview only, labelled as such.
  if (payload?.thumbnailDirectPath && payload?.mediaKey && typeof B?.downloadMediaMessage === 'function' && keyedMsgs.length) {
    try {
      const buffer = safeBuffer(await withTimeout(
        B.downloadMediaMessage(keyedMsgs[0], 'buffer', {}, { logger, reuploadRequest: reupload }), 30000, 'Thumbnail download'));
      if (buffer) return { buffer, via: 'thumbnail', isThumbnail: true };
    } catch (e) { errors.push('thumbnail: ' + String(e?.message || e).slice(0, 120)); }
  }

  // 5) Placeholder resend — ask the sender's phone for the original.
  const resend = quoted?.key?.id
    ? await waitForResentMessage(sock, quoted, msg, from, 20000)
    : { resent: null, attempted: false, reason: 'no quoted message id' };
  if (resend.resent && typeof B?.downloadContentFromMessage === 'function') {
    const { msg: rMsg, type: rType, payload: rPayload } = resend.resent;
    const rKind = rType.replace(/Message$/, '');
    try {
      if (hasDownloadInfo(rPayload)) {
        const stream = await withTimeout(B.downloadContentFromMessage(rPayload, rKind), 20000, 'Resent download');
        const buffer = safeBuffer(await withTimeout(streamToBuffer(stream), 20000, 'Resent download'));
        if (buffer) return { buffer, via: 'placeholder-resend', updatedPayload: rPayload };
      } else if (rPayload?.mediaKey && reupload) {
        const updated = await withTimeout(reupload(rMsg), 30000, 'Resent reupload');
        const { payload: uPayload } = findContent((updated && typeof updated === 'object' ? updated : rMsg)?.message);
        if (uPayload && hasDownloadInfo(uPayload)) {
          const stream = await withTimeout(B.downloadContentFromMessage(uPayload, rKind), 20000, 'Resent download after reupload');
          const buffer = safeBuffer(await withTimeout(streamToBuffer(stream), 20000, 'Resent download after reupload'));
          if (buffer) return { buffer, via: 'placeholder-resend+reupload', updatedPayload: uPayload };
        }
      }
      errors.push('placeholder-resend: resent message arrived but could not be downloaded');
    } catch (e) { errors.push('placeholder-resend: ' + String(e?.message || e).slice(0, 120)); }
  } else errors.push('placeholder-resend: ' + (resend.reason || 'no resent message arrived'));

  // 6) The bot's own download helper as a last path.
  if (typeof download === 'function') {
    try {
      const buffer = safeBuffer(await withTimeout(download({ key: keyVariants(quoted, msg, from)[0], message: envelope }), 20000, 'Download'));
      if (buffer) return { buffer, via: 'download' };
      errors.push('download: empty buffer');
    } catch (e) { errors.push('download: ' + String(e?.message || e).slice(0, 120)); }
  }

  const failure = new Error(errors.join(' | ') || 'All download paths failed');
  failure.attempts = errors;
  throw failure;
}

function buildMediaContent(kind, media, buffer, isThumbnail) {
  const caption = String(media.caption || '');
  const note = isThumbnail ? '\n\n_(Preview only — the full view-once media could not be recovered.)_' : '';
  if (kind === 'image') return { image: buffer, caption: caption + note };
  if (kind === 'video') return { video: buffer, mimetype: media.mimetype || 'video/mp4', caption: caption + note };
  if (kind === 'audio') return { audio: buffer, mimetype: media.mimetype || 'audio/ogg; codecs=opus', ptt: !!media.ptt };
  if (kind === 'document') return { document: buffer, mimetype: media.mimetype || 'application/octet-stream', fileName: String(media.fileName || media.filename || 'document'), caption: caption + note };
  if (kind === 'sticker') return { sticker: buffer };
  return null;
}

module.exports = {
  name: 'vv', alias: ['viewonce', 'reveal'], category: 'TOOLS',
  run: async (ctx) => {
    const { sock, msg, from, args, reply } = ctx;
    const mode = String(args?.[0] || '').toLowerCase();
    let quoted = getQuoted(msg);

    // Cache lookup FIRST: the original (with mediaKey) beats the
    // stripped quoted copy.
    let envelope = quoted?.message || null;
    let storeReason = '';
    if (quoted) {
      const store = await findOriginalInStore(sock, quoted, from);
      if (store.found) {
        envelope = store.found.msg.message;
        quoted = { key: { remoteJid: store.found.msg.key?.remoteJid || from, id: store.found.msg.key?.id, participant: store.found.msg.key?.participant, fromMe: false }, message: envelope };
      } else storeReason = store.reason;
    }

    if (mode === 'debug') {
      const { type, payload } = envelope ? findContent(envelope) : { type: null, payload: null };
      const d = diagnose(payload);
      return reply(card('VV DEBUG', [
        ['Reply received', quoted ? 'YES' : 'NO — message arrived as plain text with no quoted message'],
        ['Quoted type', type || '(none)'],
        ['mediaKey', d.hasMediaKey ? 'yes' : 'NO'],
        ['directPath', d.hasDirectPath ? 'yes' : 'NO'],
        ['url', d.hasUrl ? 'yes' : 'NO'],
        ['thumbnail path', d.hasThumbnailDirectPath ? 'yes' : 'NO'],
        ['Cache', storeReason || 'original found in cache'],
        ['Socket', `updateMediaMessage:${typeof sock.updateMediaMessage === 'function' ? 'yes' : 'NO'} resend:${typeof sock.requestPlaceholderResend === 'function' ? 'yes' : 'NO'} history:${typeof sock.fetchMessageHistory === 'function' ? 'yes' : 'NO'}`],
        'If mediaKey is NO, the reply is only a stub — the bot must ask the sender to resend the original.'
      ]));
    }

    let found = envelope ? findContent(envelope) : { type: null, payload: null };

    // No quoted media: try recent history sync for the last
    // view-once in this chat before giving up.
    if (!found.type || !MEDIA_TYPES.has(found.type)) {
      if (!quoted) {
        const history = await findLastViewOnceInChat(sock, from, msg.key, msg.messageTimestamp);
        if (history.found) {
          envelope = history.found.msg.message;
          quoted = { key: { remoteJid: history.found.msg.key?.remoteJid || from, id: history.found.msg.key?.id, participant: history.found.msg.key?.participant, fromMe: false }, message: envelope };
          found = { type: history.found.type, payload: history.found.payload };
        }
      }
    }

    if (!found.type || !MEDIA_TYPES.has(found.type)) {
      // Quoted plain text: send the text back.
      if (found.type === 'conversation' || found.type === 'extendedTextMessage') {
        const text = found.type === 'conversation' ? String(found.payload || '') : String(found.payload?.text || '');
        if (text) return reply(card('QUOTED MESSAGE', [text]));
      }
      if (!quoted) {
        return reply(card('VIEW ONCE', [
          'I did not receive a reply at all — your message arrived as plain text with no quoted message attached.',
          'Do it like this:',
          '1) Long-press the *unopened* view-once message',
          '2) Tap Reply',
          '3) Type `.vv` and send it as that reply',
          'If you already opened the view-once, WhatsApp removes it — a reply after opening carries no quote. Reply to a fresh view-once *before* opening it, in a chat the bot is in.'
        ]));
      }
      return reply(err('That is not a media message. Reply directly to the original view-once photo, video or voice note, then use `.vv`.'));
    }

    const { type, payload } = found;
    const kind = type.replace(/Message$/, '');
    let result;
    try {
      result = await downloadWithFallbacks(ctx, quoted, envelope, type, payload);
    } catch (e) {
      const d = diagnose(payload);
      return reply(card('VIEW ONCE', [
        'Could not retrieve this view-once media.',
        `mediaKey:${d.hasMediaKey ? 'yes' : 'NO'} · directPath:${d.hasDirectPath ? 'yes' : 'NO'} · url:${d.hasUrl ? 'yes' : 'NO'}`,
        !d.hasMediaKey
          ? 'The reply contains NO media key, so re-upload is impossible from the reply alone. The bot asked the sender phone to resend the original — if nothing came back, the sender is offline, or this view-once was not sent in a chat the bot is in.'
          : 'The reply has a media key but WhatsApp gave no file location for it. Re-upload only works while the sender is online.',
        'Try: reply `.vv` to the *unopened* view-once, sender online. If it still fails, reply `.vv debug` to the same message.'
      ]));
    }
    if (!result.buffer?.length) return reply(err('Media could not be downloaded. It may have expired or already been opened.'));
    const outgoing = buildMediaContent(kind, result.updatedPayload || payload, result.buffer, result.isThumbnail);
    if (!outgoing) return reply(err('This quoted media type is not supported.'));
    await sock.sendMessage(from, outgoing, { quoted: msg });
  }
};
