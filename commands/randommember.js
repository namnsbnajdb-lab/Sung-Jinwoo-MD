const { card } = require('../lib/ui');
const { jidNum } = require('../lib/utils');
module.exports = {
  name: 'randommember', alias: ['randmember', 'pickmember'], category: 'GROUP', group: true,
  run: async ({ reply, meta }) => {
    const p = meta.participants[Math.floor(Math.random() * meta.participants.length)];
    await reply(card('RANDOM MEMBER', [['Chosen', '@' + jidNum(p.phoneNumber || p.id)], ['From', meta.subject]]), { mentions: [p.id] });
  }
};
