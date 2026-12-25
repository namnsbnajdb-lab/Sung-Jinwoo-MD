const { card } = require('../lib/ui');
const L = [
  ['I speak without a mouth and hear without ears. What am I?', 'An echo'],
  ['What has keys but cannot open a lock?', 'A piano'],
  ['The more of me you take, the more you leave behind. What am I?', 'Footsteps'],
  ['What runs but never walks, has a mouth but never talks?', 'A river'],
  ['What has a head and a tail but no body?', 'A coin'],
  ['I am tall when I am young and short when I am old. What am I?', 'A candle'],
  ['What gets wetter the more it dries?', 'A towel'],
  ['What can you catch but never throw?', 'A cold'],
  ['What has many teeth but cannot bite?', 'A comb'],
  ['What belongs to you but others use it more than you?', 'Your name']
];
module.exports = { name: 'riddle', alias: ['riddles', 'brainteaser'], category: 'FUN',
  run: async ({ reply }) => { const [q, a] = L[Math.floor(Math.random() * L.length)];
    await reply(card('RIDDLE', [q, '', `Answer (no peeking!): ||${a}||`])); } };
