const { card, err } = require('../lib/ui');
module.exports = {
  name: 'primecheck', alias: ['isprime', 'prime'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const n = Number(args[0]);
    if (!Number.isInteger(n) || n < 0 || n > 1e12) return reply(err(`Use: ${config.prefix}primecheck 97`));
    let prime = n >= 2;
    for (let i = 2; prime && i * i <= n; i += i === 2 ? 1 : 2) if (n % i === 0) prime = false;
    await reply(card('PRIME CHECK', [['Number', n], ['Prime', prime ? 'Yes ✅' : 'No ❌']]));
  }
};
