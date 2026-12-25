const { card } = require('../lib/ui');
module.exports = { name: 'toss', alias: ['cointoss', 'tosscoin'], category: 'FUN',
  run: async ({ reply }) => reply(card('COIN TOSS', [['Result', Math.random() < 0.5 ? '🪙 Heads' : '🪙 Tails']])) };
