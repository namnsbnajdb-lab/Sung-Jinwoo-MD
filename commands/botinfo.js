const { card, infoRows } = require('../lib/ui');
const _ch = require('../lib/channel');
module.exports = {
  name: 'botinfo', alias: ['botdetails', 'aboutbot', 'credits', 'credit', 'darkknife', 'famous'], category: 'MAIN',
  run: async ({ reply, settings, config, commands, sessions }) => {
    const total = new Set(commands.values()).size;
    const up = process.uptime();
    await reply(card('BOT INFO', [
      ['Bot', settings.get().name],
      ['Commands', total],
      ['Prefix', config.prefix],
      ['Sessions', sessions.size],
      ['Uptime', `${Math.floor(up / 3600)}h ${Math.floor(up % 3600 / 60)}m`],
      ...infoRows(_ch.bundle()),
      ['Menu', `${config.prefix}menu`]
    ]), { image: true });
  }
};
