const { card, infoRows } = require('../lib/ui');
const _ch = require('../lib/channel');
module.exports = {
  name: 'owner', alias: ['creator', 'team'], category: 'MAIN',
  run: async ({ sock, from, msg, config, reply }) => {
    const n = config.owners[0];
    const g = _ch.bundle();
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${g.d}\nORG:${g.t}\nURL:${g.c}\nTEL;type=CELL;type=VOICE;waid=${n}:+${n}\nEND:VCARD`;
    await sock.sendMessage(from, { contacts: { displayName: 'Owner', contacts: [{ vcard }] } }, { quoted: msg });
    await reply(card('CREDITS', infoRows(g)));
  }
};
