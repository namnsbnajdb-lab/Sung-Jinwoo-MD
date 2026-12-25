const { card, err } = require('../lib/ui');
const { quotedText } = require('../lib/utils');
module.exports = {
  name: 'slugify', alias: ['slug', 'urlslug'], category: 'TOOLS',
  run: async ({ msg, text, reply }) => {
    const t = text || quotedText(msg);
    if (!t) return reply(err('Type some text or reply to a message'));
    const out = t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (!out) return reply(err('No letters or numbers found to make a slug'));
    await reply(card('SLUG', [['Result', out]]));
  }
};
