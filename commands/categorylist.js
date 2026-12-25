const { card } = require('../lib/ui');
module.exports = {
  name: 'categorylist', alias: ['categories', 'cmdcategories'], category: 'MAIN',
  run: async ({ reply, commands, config, isOperator }) => {
    const uniq = [...new Set(commands.values())];
    const counts = {};
    for (const c of uniq) counts[c.category || 'MAIN'] = (counts[c.category || 'MAIN'] || 0) + 1;
    const rows = Object.keys(counts).sort()
      .filter(cat => cat !== 'OWNER' || isOperator)
      .map(cat => [cat, counts[cat] + ' commands']);
    rows.push(`Tip: ${config.prefix}menu <category>`);
    await reply(card('CATEGORIES', rows));
  }
};
