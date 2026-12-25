const { card, err } = require('../lib/ui');
const { quotedText } = require('../lib/utils');
module.exports = {
  name: 'boldtext', alias: ['boldify', 'unicodebold'], category: 'TOOLS',
  run: async ({ msg, text, reply }) => {
    const t = text || quotedText(msg);
    if (!t) return reply(err('Type some text or reply to a message'));
    const out = t.replace(/[A-Za-z0-9]/g, ch => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(0x1D400 + code - 65);
      if (code >= 97 && code <= 122) return String.fromCodePoint(0x1D41A + code - 97);
      return String.fromCodePoint(0x1D7CE + code - 48);
    });
    await reply(card('BOLD TEXT', [['Result', out]]));
  }
};
