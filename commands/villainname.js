const { card, err } = require('../lib/ui');
const A = ['Shadow', 'Dark', 'Crimson', 'Silent', 'Iron', 'Night', 'Storm', 'Venom', 'Ghost', 'Black'];
const B = ['Viper', 'Reaper', 'Wolf', 'Blade', 'King', 'Queen', 'Phantom', 'Dragon', 'Raven', 'Lord'];
module.exports = {
  name: 'villainname', alias: ['villain', 'evilname'], category: 'FUN',
  run: async ({ text, reply }) => {
    const base = text.trim();
    const name = A[Math.floor(Math.random() * A.length)] + ' ' + B[Math.floor(Math.random() * B.length)];
    await reply(card('VILLAIN NAME', [[base ? base + ' becomes' : 'Your villain name', '😈 ' + name]]));
  }
};
