const { card, err } = require('../lib/ui');
const { jidNum } = require('../lib/utils');
module.exports = {
  name: 'mydp', alias: ['mypic', 'ownpic'], category: 'PERSONAL',
  run: async ({ sock, reply, senderJid }) => {
    let url = null;
    try { url = await sock.profilePictureUrl(senderJid, 'image'); } catch {}
    if (!url) return reply(err('No profile picture found (none set, or hidden by privacy settings)'));
    await reply(card('YOUR PROFILE PICTURE', [['Number', '+' + jidNum(senderJid)]]), { image: { url } });
  }
};
