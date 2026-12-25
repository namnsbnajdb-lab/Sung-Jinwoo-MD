const crypto = require('crypto');
const { card } = require('../lib/ui');
const L = ['Red 🔴', 'Blue 🔵', 'Green 🟢', 'Yellow 🟡', 'Purple 🟣', 'Orange 🟠', 'Pink 🌸', 'Black ⚫', 'White ⚪', 'Gold ✨'];
module.exports = {
  name: 'luckycolor', alias: ['luckycolour', 'todayscolor'], category: 'FUN',
  run: async ({ reply, senderJid }) => {
    const day = new Date().toISOString().slice(0, 10);
    const i = crypto.createHash('md5').update('color' + senderJid + day).digest()[0] % L.length;
    await reply(card('LUCKY COLOR', [['Today', L[i]]]));
  }
};
