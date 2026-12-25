const { card, err } = require('../lib/ui');
const gcd = (a, b) => b ? gcd(b, a % b) : a;
module.exports = {
  name: 'gcdlcm', alias: ['gcd', 'lcm'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const nums = args.map(Number).filter(n => Number.isInteger(n) && n > 0);
    if (nums.length < 2 || nums.length !== args.length) return reply(err(`Use: ${config.prefix}gcdlcm 12 18 24`));
    const g = nums.reduce(gcd);
    const l = nums.reduce((a, b) => a / gcd(a, b) * b);
    await reply(card('GCD / LCM', [['Numbers', nums.join(', ')], ['GCD', g], ['LCM', l]]));
  }
};
