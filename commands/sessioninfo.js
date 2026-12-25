const { card } = require('../lib/ui');
module.exports = {
  name: 'sessioninfo', alias: ['sessiondetails', 'connectioninfo'], category: 'MAIN',
  run: async ({ reply, number, sessions, getPairedNumbers }) => {
    let paired = [];
    try { paired = getPairedNumbers(); } catch {}
    await reply(card('SESSION INFO', [
      ['This session', '+' + number],
      ['Connected sessions', sessions.size],
      ['Paired numbers', paired.length],
      ['Status', 'Online ✅']
    ]));
  }
};
