const { card, err } = require('../lib/ui');
const { quotedText } = require('../lib/utils');
module.exports = {
  name: 'sortwords', alias: ['sorttext', 'alphasort'], category: 'TOOLS',
  run: async ({ msg, text, reply }) => {
    const t = text || quotedText(msg);
    if (!t) return reply(err('Type some words, separated by spaces or commas'));
    const words = t.split(/[\s,]+/).filter(Boolean);
    const asc = [...words].sort((a, b) => a.localeCompare(b));
    await reply(card('SORTED WORDS', [['A to Z', asc.join(', ')], ['Z to A', [...asc].reverse().join(', ')]]));
  }
};
