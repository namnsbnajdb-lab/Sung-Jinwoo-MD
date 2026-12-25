const { card } = require('../lib/ui');
module.exports = {
  name: 'groupsettings', alias: ['gsettings', 'groupconfig'], category: 'GROUP', group: true,
  run: async ({ reply, meta }) => {
    await reply(card('GROUP SETTINGS', [
      ['Group', meta.subject],
      ['Send messages', meta.announce ? 'Admins only' : 'Everyone'],
      ['Edit group info', meta.restrict ? 'Admins only' : 'Everyone'],
      ['Join approval', meta.joinApprovalMode ? 'On' : 'Off'],
      ['Members', meta.participants.length]
    ]));
  }
};
