const { card, err } = require('../lib/ui');
module.exports = {
  name: 'factorial', alias: ['nfact', 'factcalc'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const n = Number(args[0]);
    if (!Number.isInteger(n) || n < 0 || n > 1000) return reply(err(`Use: ${config.prefix}factorial 10  (whole number 0-1000)`));
    let r = 1n;
    for (let i = 2n; i <= BigInt(n); i++) r *= i;
    await reply(card('FACTORIAL', [['Input', n + '!'], ['Result', r.toString()]]));
  }
};
