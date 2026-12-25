const { card, err } = require('../lib/ui');
module.exports = {
  name: 'tipcalc', alias: ['tip', 'billtip'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const bill = Number(args[0]); const pct = Number(args[1] ?? 10); const people = Math.max(1, Math.floor(Number(args[2] ?? 1)));
    if (!(bill > 0) || !(pct >= 0) || !isFinite(people)) return reply(err(`Use: ${config.prefix}tipcalc <bill> <tip %> <people>`));
    const tip = bill * pct / 100; const total = bill + tip;
    const r = n => Math.round(n * 100) / 100;
    await reply(card('TIP', [['Bill', r(bill)], ['Tip', `${r(tip)} (${pct}%)`], ['Total', r(total)], ['Per person', r(total / people) + ` (${people} people)`]]));
  }
};
