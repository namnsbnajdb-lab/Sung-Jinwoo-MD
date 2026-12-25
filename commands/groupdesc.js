const { card } = require('../lib/ui');
module.exports = {
  name: 'groupdesc', alias: ['description', 'groupdescription'], category: 'GROUP', group: true,
  run: async ({ reply, meta }) => {
    await reply(card('GROUP DESCRIPTION', [['Group', meta.subject], meta.desc ? meta.desc.slice(0, 1000) : 'No description set for this group.']));
  }
};
