const { card } = require('../lib/ui');
const { jidNum } = require('../lib/utils');
module.exports = {
  name: 'aboutme', alias: ['myabout', 'mybio'], category: 'PERSONAL',
  run: async ({ sock, reply, senderJid, msg }) => {
    let about = null;
    try { const r = await sock.fetchStatus(senderJid); const st = Array.isArray(r) ? r[0]?.status : r?.status; about = typeof st === 'string' ? st : st?.status; } catch {}
    await reply(card('YOUR ABOUT', [['Name', msg.pushName || 'Unknown'], ['Number', '+' + jidNum(senderJid)], ['About', about || 'Hidden / empty']]));
  }
};
