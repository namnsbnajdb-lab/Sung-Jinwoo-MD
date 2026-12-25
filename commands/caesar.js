const { card, err } = require('../lib/ui');
module.exports = {
  name: 'caesar', alias: ['caesarcipher', 'rotcipher'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const shift = Number(args[0]);
    const t = args.slice(1).join(' ');
    if (!Number.isInteger(shift) || !t) return reply(err(`Use: ${config.prefix}caesar <shift> <text>  (use a negative shift to decode)`));
    const s = ((shift % 26) + 26) % 26;
    const out = t.replace(/[a-z]/gi, ch => {
      const base = ch <= 'Z' ? 65 : 97;
      return String.fromCharCode((ch.charCodeAt(0) - base + s) % 26 + base);
    });
    await reply(card('CAESAR CIPHER', [['Shift', shift], ['Result', out]]));
  }
};
