const { card, err } = require('../lib/ui');
const U = { mg: 0.000001, g: 0.001, kg: 1, ton: 1000, tonne: 1000, lb: 0.45359237, lbs: 0.45359237, oz: 0.028349523125 };
module.exports = {
  name: 'weightconvert', alias: ['weightconv', 'massconv'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const v = Number(args[0]); const from = (args[1] || '').toLowerCase(); const to = (args[2] || '').toLowerCase();
    if (!isFinite(v) || !U[from] || !U[to]) return reply(err(`Use: ${config.prefix}weightconvert 70 kg lb  (units: mg g kg ton lb oz)`));
    const out = v * U[from] / U[to];
    await reply(card('WEIGHT', [['Input', `${v} ${from}`], ['Result', `${Math.round(out * 1e6) / 1e6} ${to}`]]));
  }
};
