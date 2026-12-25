const { card, err } = require('../lib/ui');
module.exports = {
  name: 'average', alias: ['avg', 'mean'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const nums = args.join(' ').split(/[\s,]+/).filter(Boolean).map(Number);
    if (!nums.length || nums.some(n => !isFinite(n))) return reply(err(`Use: ${config.prefix}average 10 20 30`));
    const sum = nums.reduce((a, b) => a + b, 0);
    await reply(card('AVERAGE', [['Numbers', nums.join(', ')], ['Count', nums.length], ['Sum', Math.round(sum * 1e6) / 1e6], ['Average', Math.round(sum / nums.length * 1e6) / 1e6]]));
  }
};
