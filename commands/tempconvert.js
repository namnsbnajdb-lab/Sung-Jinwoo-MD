const { card, err } = require('../lib/ui');
module.exports = {
  name: 'tempconvert', alias: ['tempc', 'temperature'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const v = Number(args[0]); const from = (args[1] || 'c').toLowerCase();
    if (!isFinite(v) || !['c','f','k'].includes(from)) return reply(err(`Use: ${config.prefix}tempconvert 37 c  (unit: c, f or k)`));
    const c = from === 'c' ? v : from === 'f' ? (v - 32) * 5 / 9 : v - 273.15;
    const r = n => Math.round(n * 100) / 100;
    await reply(card('TEMPERATURE', [['Celsius', r(c) + ' °C'], ['Fahrenheit', r(c * 9 / 5 + 32) + ' °F'], ['Kelvin', r(c + 273.15) + ' K']]));
  }
};
