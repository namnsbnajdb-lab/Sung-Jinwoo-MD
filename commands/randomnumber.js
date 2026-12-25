const { card, err } = require('../lib/ui');
module.exports = {
  name: 'randomnumber', alias: ['randnum', 'randomno'], category: 'FUN',
  run: async ({ args, reply, config }) => {
    let min = Number(args[0] ?? 1); let max = Number(args[1] ?? 100);
    if (args.length === 1) { max = min; min = 1; }
    if (!Number.isInteger(min) || !Number.isInteger(max) || max < min || max - min > 1e9)
      return reply(err(`Use: ${config.prefix}randomnumber [min] [max]  (example: 1 100)`));
    await reply(card('RANDOM NUMBER', [['Range', `${min} - ${max}`], ['Result', min + Math.floor(Math.random() * (max - min + 1))]]));
  }
};
