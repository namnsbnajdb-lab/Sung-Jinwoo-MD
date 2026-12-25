const { card, err } = require('../lib/ui');
const { quotedText } = require('../lib/utils');
module.exports = {
  name: 'palindrome', alias: ['ispalindrome', 'palcheck'], category: 'TOOLS',
  run: async ({ msg, text, reply }) => {
    const t = text || quotedText(msg);
    if (!t) return reply(err('Type a word or sentence'));
    const clean = t.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!clean) return reply(err('No letters or numbers found'));
    const yes = clean === [...clean].reverse().join('');
    await reply(card('PALINDROME', [['Text', t], ['Palindrome', yes ? 'Yes ✅' : 'No ❌']]));
  }
};
