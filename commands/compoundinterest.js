const { card, err } = require('../lib/ui');
module.exports = {
  name: 'compoundinterest', alias: ['compoundcalc', 'cicalc'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const p = Number(args[0]); const rate = Number(args[1]); const years = Number(args[2]); const perYear = Math.max(1, Math.floor(Number(args[3] ?? 1)));
    if (!(p > 0) || !(rate >= 0) || !(years > 0)) return reply(err(`Use: ${config.prefix}compoundinterest <amount> <rate %> <years> [times per year]`));
    const total = p * Math.pow(1 + rate / 100 / perYear, perYear * years);
    const f = n => Math.round(n * 100) / 100;
    await reply(card('COMPOUND INTEREST', [['Amount', f(p)], ['Interest earned', f(total - p)], ['Total', f(total)]]));
  }
};
