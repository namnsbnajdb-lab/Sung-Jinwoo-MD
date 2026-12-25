const { card, err } = require('../lib/ui');
const { pickTargets, jidNum } = require('../lib/utils');
module.exports = {
  name: 'userdp', alias: ['userpic', 'getpic'], category: 'PERSONAL',
  run: async ({ sock, msg, args, reply, config }) => {
    const t = pickTargets(msg, args);
    if (!t.length) return reply(err(`Mention a user, reply to them, or use: ${config.prefix}userdp <number>`));
    let url = null;
    try { url = await sock.profilePictureUrl(t[0], 'image'); } catch {}
    if (!url) return reply(err('No profile picture found (none set, or hidden by privacy settings)'));
    await reply(card('PROFILE PICTURE', [['User', '@' + jidNum(t[0])]]), { image: { url }, mentions: [t[0]] });
  }
};
