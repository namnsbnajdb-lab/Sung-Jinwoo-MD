const { card, err } = require('../lib/ui');
module.exports = {
  name: 'numbase', alias: ['baseconvert', 'radix'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const raw = (args[0] || '').trim(); const base = Number(args[1] || 10);
    if (!raw || !Number.isInteger(base) || base < 2 || base > 36) return reply(err(`Use: ${config.prefix}numbase ff 16  (number, then its base 2-36)`));
    const n = parseInt(raw, base);
    if (!isFinite(n) || n < 0) return reply(err('That is not a valid number in that base'));
    await reply(card('NUMBER BASES', [['Decimal', n], ['Binary', n.toString(2)], ['Octal', n.toString(8)], ['Hexadecimal', n.toString(16).toUpperCase()]]));
  }
};
