const { card, err } = require('../lib/ui');
const { pickTargets, jidNum } = require('../lib/utils');
// Full-size profile picture: mention / reply / number, or your own with no input.
module.exports = {
  name: 'fulldp', alias: ['fullpic', 'hdpp'], category: 'PERSONAL',
  run: async ({ sock, msg, args, reply, senderJid }) => {
    const t = pickTargets(msg, args);
    const jid = t.length ? t[0] : senderJid;
    let url = null;
    try { url = await sock.profilePictureUrl(jid, 'image'); } catch {}
    if (!url) return reply(err('No profile picture found (none set, or hidden by privacy settings)'));
    await reply(card('FULL PROFILE PICTURE', [['User', '@' + jidNum(jid)]]), { image: { url }, mentions: [jid] });
  }
};
