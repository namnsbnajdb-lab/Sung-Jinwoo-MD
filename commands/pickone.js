const { card, err } = require('../lib/ui');
module.exports = {
  name: 'pickone', alias: ['chooseone', 'pickchoice'], category: 'FUN',
  run: async ({ text, reply, config }) => {
    const options = text.split(/,|\bor\b/i).map(s => s.trim()).filter(Boolean);
    if (options.length < 2) return reply(err(`Use: ${config.prefix}pickone tea, coffee, juice`));
    await reply(card('PICK ONE', [['Options', options.join(' • ')], ['Chosen', '🎯 ' + options[Math.floor(Math.random() * options.length)]]]));
  }
};
