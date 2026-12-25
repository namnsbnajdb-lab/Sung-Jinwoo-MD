const { card } = require('../lib/ui');
const { pickTargets, jidNum } = require('../lib/utils');
const L = ['You are like a cloud — when you disappear, it is a beautiful day.', 'Your secrets are always safe with me. I never even listen to them.', 'You bring everyone so much joy — when you leave the room.', 'I would agree with you, but then we would both be wrong.', 'You have something on your chin... no, the third one down.', 'Your phone battery lasts longer than your attention span.', 'You are proof that evolution can go in reverse.', 'If laziness was an Olympic sport, you would come fourth — too lazy to finish.'];
module.exports = {
  name: 'roast', alias: ['roastme', 'lightroast'], category: 'FUN',
  run: async ({ msg, args, reply, senderJid }) => {
    const t = pickTargets(msg, args);
    const who = t.length ? t[0] : senderJid;
    await reply(card('ROAST', [`@${jidNum(who)}`, '🔥 ' + L[Math.floor(Math.random() * L.length)]]), { mentions: [who] });
  }
};
