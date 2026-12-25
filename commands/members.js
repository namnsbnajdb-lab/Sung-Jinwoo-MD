const { card } = require('../lib/ui');
const { jidNum } = require('../lib/utils');
module.exports = {
  name: 'members', alias: ['memberlist', 'groupmembers'], category: 'GROUP', group: true,
  run: async ({ reply, meta }) => {
    const list = meta.participants.slice(0, 100);
    const rows = [[ 'Group', meta.subject ], [ 'Showing', `${list.length} of ${meta.participants.length}` ],
      ...list.map((p, i) => `${i + 1}. @${jidNum(p.phoneNumber || p.id)}${p.admin ? ' 👑' : ''}`)];
    await reply(card('MEMBERS', rows), { mentions: list.map(p => p.id) });
  }
};
