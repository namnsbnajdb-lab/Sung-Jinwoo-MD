const { card, err } = require('../lib/ui');
const U = { ms: 0.001, sec: 1, s: 1, min: 60, minute: 60, hr: 3600, hour: 3600, day: 86400, week: 604800, year: 31557600 };
module.exports = {
  name: 'timeconvert', alias: ['timeconv', 'durationconv'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const v = Number(args[0]); const from = (args[1] || '').toLowerCase(); const to = (args[2] || '').toLowerCase();
    if (!isFinite(v) || !U[from] || !U[to]) return reply(err(`Use: ${config.prefix}timeconvert 90 min hr  (units: ms sec min hr day week year)`));
    const out = v * U[from] / U[to];
    await reply(card('TIME CONVERT', [['Input', `${v} ${from}`], ['Result', `${Math.round(out * 1e6) / 1e6} ${to}`]]));
  }
};
