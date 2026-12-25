const { card, err } = require('../lib/ui');
const { quotedText } = require('../lib/utils');
module.exports = {
  name: 'titlecase', alias: ['titletext', 'capitalize'], category: 'TOOLS',
  run: async ({ msg, text, reply }) => {
    const t = text || quotedText(msg);
    if (!t) return reply(err('Type some text or reply to a message'));
    const out = t.toLowerCase().replace(/\b[a-z]/g, ch => ch.toUpperCase());
    await reply(card('TITLE CASE', [['Result', out]]));
  }
};
