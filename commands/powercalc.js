const { card, err } = require('../lib/ui');
module.exports = {
  name: 'powercalc', alias: ['powerof', 'exponent'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const a = Number(args[0]); const b = Number(args[1]);
    if (!isFinite(a) || !isFinite(b)) return reply(err(`Use: ${config.prefix}powercalc 2 10  (base, exponent)`));
    const r = Math.pow(a, b);
    if (!isFinite(r)) return reply(err('Result is too large'));
    await reply(card('POWER', [['Input', `${a} ^ ${b}`], ['Result', Math.round(r * 1e8) / 1e8]]));
  }
};
