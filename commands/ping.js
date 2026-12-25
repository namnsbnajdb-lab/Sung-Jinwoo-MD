const { card } = require('../lib/ui');
module.exports = {
  name: 'ping', category: 'MAIN',
  run: async ({ sock, from, msg, reply }) => {
    const t = Date.now();
    await sock.sendMessage(from, { text: '🏓 Pinging...' }, { quoted: msg });
    await reply(card('PONG', [['Speed', `${Date.now() - t} ms`]]));
  }
};
