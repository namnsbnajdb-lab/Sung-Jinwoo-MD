const { card, err } = require('../lib/ui');
const A = ['shadow', 'dark', 'silent', 'crimson', 'golden', 'storm', 'night', 'iron', 'ghost', 'royal'];
const B = ['hunter', 'monarch', 'wolf', 'blade', 'king', 'queen', 'phoenix', 'dragon', 'raven', 'knight'];
module.exports = {
  name: 'usernamegen', alias: ['username', 'usernameideas'], category: 'FUN',
  run: async ({ text, reply, config }) => {
    const base = text.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!base) return reply(err(`Use: ${config.prefix}usernamegen <your name>`));
    const ideas = new Set();
    while (ideas.size < 6) {
      const a = A[Math.floor(Math.random() * A.length)]; const b = B[Math.floor(Math.random() * B.length)];
      const n = Math.floor(Math.random() * 900 + 100);
      ideas.add([`${a}.${base}`, `${base}_${b}`, `${a}${b}${n}`, `${base}.official`, `the.${base}`, `${base}${n}`][Math.floor(Math.random() * 6)]);
    }
    await reply(card('USERNAME IDEAS', [...ideas].map((x, i) => `${i + 1}. @${x}`)));
  }
};
