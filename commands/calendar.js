const { card, err } = require('../lib/ui');
module.exports = {
  name: 'calendar', alias: ['monthcalendar', 'calmonth'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const now = new Date();
    const year = Number(args[0] ?? now.getFullYear());
    const month = Number(args[1] ?? now.getMonth() + 1);
    if (!Number.isInteger(year) || year < 1900 || year > 2100 || !Number.isInteger(month) || month < 1 || month > 12)
      return reply(err(`Use: ${config.prefix}calendar [year] [month 1-12]`));
    const first = new Date(year, month - 1, 1);
    const days = new Date(year, month, 0).getDate();
    const name = first.toLocaleString('en-GB', { month: 'long' });
    const cells = [...Array(first.getDay()).fill('  '), ...Array.from({ length: days }, (_, i) => String(i + 1).padStart(2, ' '))];
    const rows = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7).join(' '));
    await reply(card(`CALENDAR — ${name} ${year}`, ['Su Mo Tu We Th Fr Sa', ...rows]));
  }
};
