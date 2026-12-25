const { card, err } = require('../lib/ui');
const { pickTargets, jidNum } = require('../lib/utils');
module.exports = {
  name: 'userabout', alias: ['getbio', 'aboutuser'], category: 'PERSONAL',
  run: async ({ sock, msg, args, reply, config }) => {
    const t = pickTargets(msg, args);
    if (!t.length) return reply(err(`Mention a user, reply to them, or use: ${config.prefix}userabout <number>`));
    let about = null;
    try { const r = await sock.fetchStatus(t[0]); const st = Array.isArray(r) ? r[0]?.status : r?.status; about = typeof st === 'string' ? st : st?.status; } catch {}
    await reply(card('ABOUT', [['User', '@' + jidNum(t[0])], ['About', about || 'Hidden / empty']]), { mentions: [t[0]] });
  }
};
