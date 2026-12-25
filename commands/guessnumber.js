const crypto = require('crypto');
const { card, err } = require('../lib/ui');
// One secret number per user per day (1-100), so hints stay consistent.
module.exports = {
  name: 'guessnumber', alias: ['guessnum', 'numguess'], category: 'FUN',
  run: async ({ args, reply, config, senderJid }) => {
    const guess = Number(args[0]);
    if (!Number.isInteger(guess) || guess < 1 || guess > 100)
      return reply(err(`Use: ${config.prefix}guessnumber <1-100>  (same secret all day, keep guessing)`));
    const day = new Date().toISOString().slice(0, 10);
    const secret = crypto.createHash('md5').update(senderJid + day).digest()[0] % 100 + 1;
    const hint = guess === secret ? '🎉 Correct! You found it.' : guess < secret ? '📈 Too low — try higher' : '📉 Too high — try lower';
    await reply(card('GUESS THE NUMBER', [['Your guess', guess], ['Hint', hint]]));
  }
};
