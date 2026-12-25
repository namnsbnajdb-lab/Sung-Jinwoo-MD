const { card, err } = require('../lib/ui');
module.exports = {
  name: 'passwordstrength', alias: ['passstrength', 'checkpass'], category: 'FUN',
  run: async ({ text, reply, config }) => {
    const p = text.trim();
    if (!p) return reply(err(`Use: ${config.prefix}passwordstrength <password>  (checked locally, never stored)`));
    let score = 0;
    if (p.length >= 8) score++;
    if (p.length >= 12) score++;
    if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score++;
    if (/\d/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    if (/^(password|123456|qwerty|admin|letmein)/i.test(p)) score = Math.min(score, 1);
    const label = ['Very weak 🔴', 'Weak 🟠', 'Fair 🟡', 'Good 🟢', 'Strong 🟢', 'Very strong 💪'][score];
    const bar = '█'.repeat(score) + '░'.repeat(5 - score);
    await reply(card('PASSWORD STRENGTH', [['Length', p.length + ' characters'], ['Strength', label], bar]));
  }
};
