const { card, err } = require('../lib/ui');
module.exports = {
  name: 'countdown', alias: ['daysto', 'daysleft'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const raw = (args[0] || '').trim();
    const m = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (!m) return reply(err(`Use: ${config.prefix}countdown YYYY-MM-DD  (example: 2027-01-01)`));
    const target = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    if (isNaN(target) || target.getMonth() !== Number(m[2]) - 1) return reply(err('That date does not exist'));
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const diff = Math.round((target - today) / 86400000);
    const label = diff > 0 ? `${diff} day${diff === 1 ? '' : 's'} left` : diff === 0 ? 'That is today! 🎉' : `${-diff} day${diff === -1 ? '' : 's'} ago`;
    await reply(card('COUNTDOWN', [['Date', raw], ['Result', label]]));
  }
};
