const { card, err } = require('../lib/ui');
const { quotedText } = require('../lib/utils');
module.exports = {
  name: 'claptext', alias: ['clapify', 'clapwords'], category: 'TOOLS',
  run: async ({ msg, text, reply }) => {
    const t = text || quotedText(msg);
    if (!t) return reply(err('Type some text or reply to a message'));
    await reply(card('CLAP TEXT', [['Result', t.trim().split(/\s+/).join(' 👏 ') + ' 👏']]));
  }
};
