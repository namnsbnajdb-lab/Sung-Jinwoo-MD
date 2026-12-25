const crypto = require('crypto');
const { card } = require('../lib/ui');
module.exports = {
  name: 'luckynumber', alias: ['luckyno', 'dailynumber'], category: 'FUN',
  run: async ({ reply, senderJid }) => {
    const day = new Date().toISOString().slice(0, 10);
    const n = crypto.createHash('md5').update('luckyno' + senderJid + day).digest()[0] % 100 + 1;
    await reply(card('LUCKY NUMBER', [['Today', '🍀 ' + n]]));
  }
};
