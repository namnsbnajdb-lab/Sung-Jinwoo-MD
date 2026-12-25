const { card, err } = require('../lib/ui');
const U = { mm: 0.001, cm: 0.01, m: 1, km: 1000, inch: 0.0254, in: 0.0254, ft: 0.3048, feet: 0.3048, yd: 0.9144, yard: 0.9144, mi: 1609.344, mile: 1609.344 };
module.exports = {
  name: 'lengthconvert', alias: ['lenconv', 'lengthconv'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const v = Number(args[0]); const from = (args[1] || '').toLowerCase(); const to = (args[2] || '').toLowerCase();
    if (!isFinite(v) || !U[from] || !U[to]) return reply(err(`Use: ${config.prefix}lengthconvert 5 km mi  (units: mm cm m km inch ft yd mi)`));
    const out = v * U[from] / U[to];
    await reply(card('LENGTH', [['Input', `${v} ${from}`], ['Result', `${Math.round(out * 1e6) / 1e6} ${to}`]]));
  }
};
