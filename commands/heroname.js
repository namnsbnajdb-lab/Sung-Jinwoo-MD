const { card } = require('../lib/ui');
const A = ['Captain', 'Shadow', 'Star', 'Thunder', 'Golden', 'Silver', 'Iron', 'Storm', 'Night', 'Solar'];
const B = ['Falcon', 'Monarch', 'Guardian', 'Knight', 'Hunter', 'Blade', 'Phoenix', 'Wolf', 'Arrow', 'Flame'];
module.exports = {
  name: 'heroname', alias: ['hero', 'supername'], category: 'FUN',
  run: async ({ text, reply }) => {
    const base = text.trim();
    const name = A[Math.floor(Math.random() * A.length)] + ' ' + B[Math.floor(Math.random() * B.length)];
    await reply(card('HERO NAME', [[base ? base + ' becomes' : 'Your hero name', '🦸 ' + name]]));
  }
};
