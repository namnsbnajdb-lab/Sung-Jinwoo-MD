const { card, err } = require('../lib/ui');
module.exports = {
  name: 'simpleinterest', alias: ['interestcalc', 'sicalc'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const p = Number(args[0]); const rate = Number(args[1]); const years = Number(args[2]);
    if (!(p > 0) || !(rate >= 0) || !(years > 0)) return reply(err(`Use: ${config.prefix}simpleinterest <amount> <rate %> <years>`));
    const interest = p * rate * years / 100;
    const f = n => Math.round(n * 100) / 100;
    await reply(card('SIMPLE INTEREST', [['Amount', f(p)], ['Interest', f(interest)], ['Total', f(p + interest)]]));
  }
};
