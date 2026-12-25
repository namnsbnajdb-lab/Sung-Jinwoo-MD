const { card, err } = require('../lib/ui');
module.exports = {
  name: 'taxcalc', alias: ['tax', 'vatcalc'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const amount = Number(args[0]); const pct = Number(args[1]);
    if (!(amount >= 0) || !(pct >= 0)) return reply(err(`Use: ${config.prefix}taxcalc <amount> <tax %>`));
    const tax = amount * pct / 100;
    const f = n => Math.round(n * 100) / 100;
    await reply(card('TAX', [['Amount before tax', f(amount)], ['Tax', `${f(tax)} (${pct}%)`], ['Total with tax', f(amount + tax)]]));
  }
};
