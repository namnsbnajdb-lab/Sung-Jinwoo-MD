const { card, err } = require('../lib/ui');
const MOVES = { rock: '🪨 Rock', paper: '📄 Paper', scissors: '✂️ Scissors' };
const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
module.exports = {
  name: 'rps', alias: ['rockpaperscissors', 'janken'], category: 'FUN',
  run: async ({ args, reply, config }) => {
    const mine = (args[0] || '').toLowerCase();
    if (!MOVES[mine]) return reply(err(`Use: ${config.prefix}rps rock | paper | scissors`));
    const bot = Object.keys(MOVES)[Math.floor(Math.random() * 3)];
    const result = mine === bot ? 'Draw 🤝' : BEATS[mine] === bot ? 'You win 🎉' : 'Bot wins 🤖';
    await reply(card('ROCK PAPER SCISSORS', [['You', MOVES[mine]], ['Bot', MOVES[bot]], ['Result', result]]));
  }
};
