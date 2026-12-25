const { card, err } = require('../lib/ui');
const TABLE = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
const VAL = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
module.exports = {
  name: 'romannumeral', alias: ['roman', 'toroman'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const raw = (args[0] || '').trim().toUpperCase();
    if (!raw) return reply(err(`Use: ${config.prefix}roman 2026  or  ${config.prefix}roman MMXXVI`));
    if (/^\d+$/.test(raw)) {
      let n = Number(raw);
      if (n < 1 || n > 3999) return reply(err('Roman numerals here work for 1 to 3999'));
      let out = '';
      for (const [v, s] of TABLE) while (n >= v) { out += s; n -= v; }
      return reply(card('ROMAN NUMERAL', [['Number', raw], ['Roman', out]]));
    }
    if (!/^[IVXLCDM]+$/.test(raw)) return reply(err('Use digits 1-3999 or a Roman numeral like MMXXVI'));
    let total = 0;
    for (let i = 0; i < raw.length; i++) total += VAL[raw[i]] < (VAL[raw[i + 1]] || 0) ? -VAL[raw[i]] : VAL[raw[i]];
    await reply(card('ROMAN NUMERAL', [['Roman', raw], ['Number', total]]));
  }
};
