const { card, err } = require('../lib/ui');
module.exports = {
  name: 'groupdp', alias: ['gpic', 'groupphoto'], category: 'GROUP', group: true,
  run: async ({ sock, from, reply, meta }) => {
    let url = null;
    try { url = await sock.profilePictureUrl(from, 'image'); } catch {}
    if (!url) return reply(err('This group has no profile picture (or it is hidden)'));
    await reply(card('GROUP PICTURE', [['Group', meta.subject]]), { image: { url } });
  }
};
