const { card, err } = require('../lib/ui');
module.exports = {
  name: 'gradecalc', alias: ['grade', 'marksgrade'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const got = Number(args[0]); const total = Number(args[1] ?? 100);
    if (!(got >= 0) || !(total > 0) || got > total) return reply(err(`Use: ${config.prefix}gradecalc <marks> <total marks>`));
    const pct = got / total * 100;
    const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 50 ? 'D' : pct >= 40 ? 'E' : 'F';
    await reply(card('GRADE', [['Marks', `${got} / ${total}`], ['Percentage', Math.round(pct * 100) / 100 + '%'], ['Grade', grade]]));
  }
};
