const { card } = require('../lib/ui');
const L = ['Invisibility for 1 hour a day', 'Teleport anywhere you have been before', 'Read minds, but only on Tuesdays', 'Super speed when nobody is watching', 'Talk to animals', 'Freeze time for 10 seconds', 'Fly, but only as fast as a bicycle', 'Perfect memory for everything you read', 'Heal any small injury with a touch', 'Turn invisible when you sneeze', 'Breathe underwater', 'See 5 minutes into the future'];
module.exports = { name: 'superpower', alias: ['mysuperpower', 'heropower'], category: 'FUN',
  run: async ({ reply }) => reply(card('YOUR SUPERPOWER', ['🦸 ' + L[Math.floor(Math.random() * L.length)]])) };
