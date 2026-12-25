const { card, err } = require('../lib/ui');
module.exports = {
  name: 'speedconvert', alias: ['velocity', 'speedconv'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const v = Number(args[0]); const from = (args[1] || 'kmh').toLowerCase();
    if (!isFinite(v) || v < 0 || !['kmh', 'mph', 'ms', 'knots'].includes(from)) return reply(err(`Use: ${config.prefix}speedconvert 60 kmh  (unit: kmh, mph, ms or knots)`));
    const kmh = from === 'kmh' ? v : from === 'mph' ? v * 1.609344 : from === 'ms' ? v * 3.6 : v * 1.852;
    const r = n => Math.round(n * 100) / 100;
    await reply(card('SPEED', [['km/h', r(kmh)], ['mph', r(kmh / 1.609344)], ['m/s', r(kmh / 3.6)], ['knots', r(kmh / 1.852)]]));
  }
};
