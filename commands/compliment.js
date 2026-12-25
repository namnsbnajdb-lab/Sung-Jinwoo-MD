const { card } = require('../lib/ui');
const { pickTargets, jidNum } = require('../lib/utils');
const L = ['You have a great smile — it makes people\'s day better.', 'You are smarter than you give yourself credit for.', 'Your kindness does not go unnoticed.', 'You make hard things look easy.', 'People feel comfortable around you.', 'Your ideas are genuinely interesting.', 'You have excellent taste.', 'You are a loyal friend, and that is rare.', 'Your laugh is contagious in the best way.', 'You are doing better than you think.'];
module.exports = {
  name: 'compliment', alias: ['complimentme', 'praise'], category: 'FUN',
  run: async ({ msg, args, reply, senderJid }) => {
    const t = pickTargets(msg, args);
    const who = t.length ? t[0] : senderJid;
    await reply(card('COMPLIMENT', [`@${jidNum(who)}`, L[Math.floor(Math.random() * L.length)]]), { mentions: [who] });
  }
};
