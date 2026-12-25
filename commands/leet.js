const { card, err } = require('../lib/ui');
const { quotedText } = require('../lib/utils');
const MAP = { a: '4', e: '3', i: '1', o: '0', s: '5', t: '7', l: '1', g: '9', b: '8' };
module.exports = {
  name: 'leet', alias: ['leetspeak', 'leettext'], category: 'TOOLS',
  run: async ({ msg, text, reply }) => {
    const t = text || quotedText(msg);
    if (!t) return reply(err('Type some text or reply to a message'));
    await reply(card('LEET', [['Result', t.replace(/[a-z]/gi, ch => MAP[ch.toLowerCase()] || ch)]]));
  }
};
