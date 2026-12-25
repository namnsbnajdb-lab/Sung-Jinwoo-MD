const { card, err } = require('../lib/ui');
module.exports = {
  name: 'shufflelist', alias: ['shuffle', 'shufflenames'], category: 'FUN',
  run: async ({ text, reply, config }) => {
    const items = text.split(/,|\s+/).map(s => s.trim()).filter(Boolean);
    if (items.length < 2) return reply(err(`Use: ${config.prefix}shufflelist Ali, Sara, Rahim, Mina`));
    for (let i = items.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [items[i], items[j]] = [items[j], items[i]]; }
    await reply(card('SHUFFLED', items.map((x, i) => `${i + 1}. ${x}`)));
  }
};
