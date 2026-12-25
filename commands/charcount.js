const { card, err } = require('../lib/ui');
const { quotedText } = require('../lib/utils');
module.exports = {
  name: 'charcount', alias: ['chars', 'countchars'], category: 'TOOLS',
  run: async ({ msg, text, reply }) => {
    const t = text || quotedText(msg);
    if (!t) return reply(err('Type some text or reply to a message'));
    await reply(card('CHARACTER COUNT', [['Characters', [...t].length], ['Without spaces', t.replace(/\s/g, '').length], ['Spaces', (t.match(/ /g) || []).length], ['Digits', (t.match(/\d/g) || []).length], ['Letters', (t.match(/[A-Za-z]/g) || []).length]]));
  }
};
