const { card } = require('../lib/ui');
const L = ['Fly like a bird or swim like a fish?', 'Always be 10 minutes late or 20 minutes early?', 'Live without music or without movies?', 'Have unlimited money or unlimited time?', 'Speak every language or play every instrument?', 'Live in the mountains or by the sea?', 'Always whisper or always shout?', 'Know the date of your death or the cause?', 'Be able to teleport or read minds?', 'Give up your phone or give up TV forever?'];
module.exports = { name: 'wouldyourather', alias: ['wyr', 'rather'], category: 'FUN',
  run: async ({ reply }) => reply(card('WOULD YOU RATHER', ['🤔 ' + L[Math.floor(Math.random() * L.length)]])) };
