const { card } = require('../lib/ui');
const { jidNum } = require('../lib/utils');
module.exports = {
  name: 'senderinfo', alias: ['whoami', 'myinfo'], category: 'PERSONAL',
  run: async ({ reply, senderJid, msg, isOwner, isOperator, isSelf, isGroup, from }) => {
    const role = isOwner ? 'Owner' : isSelf ? 'Bot account' : isOperator ? 'Bot admin' : 'User';
    await reply(card('YOUR INFO', [['Name', msg.pushName || 'Unknown'], ['Number', '+' + jidNum(senderJid)], ['Role', role], ['Chat', isGroup ? 'Group' : 'Private'], ['Chat ID', from]]));
  }
};
