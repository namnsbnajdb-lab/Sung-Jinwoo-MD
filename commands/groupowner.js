const { card } = require('../lib/ui');
const { jidNum } = require('../lib/utils');
module.exports = {
  name: 'groupowner', alias: ['gowner', 'groupcreator'], category: 'GROUP', group: true,
  run: async ({ reply, meta }) => {
    const owner = meta.owner || meta.ownerPn || meta.participants.find(p => p.admin === 'superadmin')?.id || '';
    if (!owner) return reply(card('GROUP OWNER', [['Group', meta.subject], ['Owner', 'Unknown']]));
    await reply(card('GROUP OWNER', [['Group', meta.subject], ['Owner', '@' + jidNum(owner)]]), { mentions: [owner] });
  }
};
