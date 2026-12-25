const { card, err } = require('../lib/ui');
const PRE = ['Mr', 'Captain', 'Little', 'Super', 'Doctor', 'King', 'Queen', 'Boss', 'Legend', 'Shadow'];
const SUF = ['Pro', 'X', '007', 'King', 'Star', 'Boy', 'Girl', 'Boss', 'Master', 'Hero'];
module.exports = {
  name: 'nicknamegen', alias: ['nickname', 'nickgen'], category: 'FUN',
  run: async ({ text, reply, config }) => {
    const base = text.trim().split(/\s+/)[0];
    if (!base) return reply(err(`Use: ${config.prefix}nicknamegen <your name>`));
    const ideas = new Set();
    while (ideas.size < 5) ideas.add(Math.random() < 0.5 ? PRE[Math.floor(Math.random() * PRE.length)] + ' ' + base : base + ' ' + SUF[Math.floor(Math.random() * SUF.length)]);
    await reply(card('NICKNAMES', [...ideas].map((x, i) => `${i + 1}. ${x}`)));
  }
};
