const crypto = require('crypto');
const { card } = require('../lib/ui');
module.exports = {
  name: 'luckmeter', alias: ['luckpercent', 'dailyluck'], category: 'FUN',
  run: async ({ reply, senderJid, msg }) => {
    const day = new Date().toISOString().slice(0, 10);
    const pct = crypto.createHash('md5').update('luck' + senderJid + day).digest()[0] % 101;
    const bar = '█'.repeat(Math.round(pct / 10)) + '░'.repeat(10 - Math.round(pct / 10));
    await reply(card('LUCK METER', [['Name', msg.pushName || 'You'], ['Today\'s luck', pct + '%'], bar]));
  }
};
