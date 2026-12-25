const { card } = require('../lib/ui');
const { adminsOf } = require('../lib/group');
module.exports = {
  name: 'membercount', alias: ['countmembers', 'totalmembers'], category: 'GROUP', group: true,
  run: async ({ reply, meta }) => {
    const admins = adminsOf(meta).length;
    await reply(card('MEMBER COUNT', [['Group', meta.subject], ['Total members', meta.participants.length], ['Admins', admins], ['Regular members', meta.participants.length - admins]]));
  }
};
