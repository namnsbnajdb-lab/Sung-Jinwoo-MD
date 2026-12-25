const { card, err } = require('../lib/ui');
const SIGNS = { aries:['♈','Mar 21 - Apr 19','Bold and energetic. A good day to start something new.'], taurus:['♉','Apr 20 - May 20','Patient and steady. Money matters need care today.'], gemini:['♊','May 21 - Jun 20','Curious and chatty. An old friend may message you.'], cancer:['♋','Jun 21 - Jul 22','Home and family come first. Trust your feelings.'], leo:['♌','Jul 23 - Aug 22','Confident and bright. Others notice your work.'], virgo:['♍','Aug 23 - Sep 22','Detail-focused. Finish one pending task today.'], libra:['♎','Sep 23 - Oct 22','Balanced and kind. A small decision brings peace.'], scorpio:['♏','Oct 23 - Nov 21','Focused and intense. Keep your plans private for now.'], sagittarius:['♐','Nov 22 - Dec 21','Adventurous mood. Say yes to a small trip or plan.'], capricorn:['♑','Dec 22 - Jan 19','Disciplined. Slow progress is still progress.'], aquarius:['♒','Jan 20 - Feb 18','Original ideas flow. Share one with a friend.'], pisces:['♓','Feb 19 - Mar 20','Dreamy and creative. Rest is also productive.'] };
module.exports = {
  name: 'horoscope', alias: ['zodiac', 'starsign'], category: 'FUN',
  run: async ({ args, reply, config }) => {
    const sign = (args[0] || '').toLowerCase();
    if (!SIGNS[sign]) return reply(err(`Use: ${config.prefix}horoscope <sign>  (aries, taurus, gemini, cancer, leo, virgo, libra, scorpio, sagittarius, capricorn, aquarius, pisces)`));
    const [icon, dates, text] = SIGNS[sign];
    await reply(card('HOROSCOPE', [['Sign', `${icon} ${sign[0].toUpperCase() + sign.slice(1)}`], ['Dates', dates], text]));
  }
};
