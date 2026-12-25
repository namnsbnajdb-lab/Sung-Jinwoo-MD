const { card, err } = require('../lib/ui');
module.exports = {
  name: 'median', alias: ['mediancalc', 'middlevalue'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const nums = args.join(' ').split(/[\s,]+/).filter(Boolean).map(Number);
    if (!nums.length || nums.some(n => !isFinite(n))) return reply(err(`Use: ${config.prefix}median 3 9 5 7`));
    const s = [...nums].sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    const med = s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
    await reply(card('MEDIAN', [['Sorted', s.join(', ')], ['Median', med], ['Min', s[0]], ['Max', s[s.length - 1]]]));
  }
};
