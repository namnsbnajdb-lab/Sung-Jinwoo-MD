const crypto = require('crypto');
const { card, err } = require('../lib/ui');
module.exports = {
  name: 'lovemeter', alias: ['lovepercent', 'love2'], category: 'FUN',
  run: async ({ text, reply, config }) => {
    const parts = text.split(/\+|&|\band\b/i).map(s => s.trim()).filter(Boolean);
    if (parts.length < 2) return reply(err(`Use: ${config.prefix}lovemeter Name1 + Name2`));
    const key = parts.slice(0, 2).map(s => s.toLowerCase()).sort().join('-');
    const pct = crypto.createHash('md5').update('love' + key).digest()[0] % 101;
    const bar = '❤️'.repeat(Math.round(pct / 10)) + '🤍'.repeat(10 - Math.round(pct / 10));
    await reply(card('LOVE METER', [`${parts[0]} ❤️ ${parts[1]}`, ['Match', pct + '%'], bar]));
  }
};
