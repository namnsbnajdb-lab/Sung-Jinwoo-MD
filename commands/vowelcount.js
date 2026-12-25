const { card, err } = require('../lib/ui');
const { quotedText } = require('../lib/utils');
module.exports = {
  name: 'vowelcount', alias: ['vowels', 'countvowels'], category: 'TOOLS',
  run: async ({ msg, text, reply }) => {
    const t = text || quotedText(msg);
    if (!t) return reply(err('Type some text or reply to a message'));
    const lower = t.toLowerCase();
    const count = ch => (lower.match(new RegExp(ch, 'g')) || []).length;
    const vowels = ['a', 'e', 'i', 'o', 'u'].reduce((s, ch) => s + count(ch), 0);
    const letters = (t.match(/[A-Za-z]/g) || []).length;
    await reply(card('VOWELS', [['Vowels', vowels], ['Consonants', letters - vowels], ['A / E / I / O / U', ['a','e','i','o','u'].map(count).join(' / ')]]));
  }
};
