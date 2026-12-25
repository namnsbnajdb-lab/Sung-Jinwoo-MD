const { card, err } = require('../lib/ui');
module.exports = {
  name: 'squareroot', alias: ['sqrt', 'rootcalc'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const n = Number(args[0]);
    if (!isFinite(n) || n < 0) return reply(err(`Use: ${config.prefix}squareroot 144`));
    await reply(card('SQUARE ROOT', [['Number', n], ['Square root', Math.round(Math.sqrt(n) * 1e8) / 1e8], ['Cube root', Math.round(Math.cbrt(n) * 1e8) / 1e8]]));
  }
};
