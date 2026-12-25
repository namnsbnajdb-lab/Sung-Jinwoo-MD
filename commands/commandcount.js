const { card } = require('../lib/ui');
module.exports = {
  name: 'commandcount', alias: ['cmdcount', 'totalcommands'], category: 'MAIN',
  run: async ({ reply, commands }) => {
    const uniq = [...new Set(commands.values())];
    const aliases = uniq.reduce((s, c) => s + (c.alias || []).length, 0);
    await reply(card('COMMAND COUNT', [['Total commands', uniq.length], ['Aliases', aliases], ['Names you can type', uniq.length + aliases]]));
  }
};
