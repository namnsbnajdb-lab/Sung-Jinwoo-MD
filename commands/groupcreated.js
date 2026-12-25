const { card } = require('../lib/ui');
const { fmtDate } = require('../lib/utils');
module.exports = {
  name: 'groupcreated', alias: ['gcreated', 'groupage'], category: 'GROUP', group: true,
  run: async ({ reply, meta, config }) => {
    if (!meta.creation) return reply(card('GROUP CREATED', [['Group', meta.subject], ['Created', 'Unknown']]));
    const days = Math.floor((Date.now() / 1000 - meta.creation) / 86400);
    await reply(card('GROUP CREATED', [['Group', meta.subject], ['Created', fmtDate(meta.creation, config.timezone)], ['Age', days + ' day' + (days === 1 ? '' : 's')]]));
  }
};
