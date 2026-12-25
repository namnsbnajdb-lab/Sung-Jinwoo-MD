const { card, err } = require('../lib/ui');
module.exports = {
  name: 'loancalc', alias: ['loan', 'emi'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const principal = Number(args[0]); const annualRate = Number(args[1]); const months = Math.floor(Number(args[2]));
    if (!(principal > 0) || !(annualRate >= 0) || !(months > 0)) return reply(err(`Use: ${config.prefix}loancalc <amount> <yearly interest %> <months>`));
    const r = annualRate / 1200;
    const emi = r === 0 ? principal / months : principal * r * Math.pow(1 + r, months) / (Math.pow(1 + r, months) - 1);
    const total = emi * months;
    const f = n => Math.round(n * 100) / 100;
    await reply(card('LOAN', [['Amount', f(principal)], ['Monthly payment', f(emi)], ['Total paid', f(total)], ['Total interest', f(total - principal)]]));
  }
};
