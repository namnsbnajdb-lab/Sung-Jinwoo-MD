const { card, err } = require('../lib/ui');
module.exports = {
  name: 'volumecalc', alias: ['shapevolume', 'volumecalculator'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const shape = (args[0] || '').toLowerCase(); const a = Number(args[1]); const b = Number(args[2]); const c = Number(args[3]);
    const usage = `Use: ${config.prefix}volumecalc cube <side> | box <l> <w> <h> | sphere <radius> | cylinder <radius> <height>`;
    let vol;
    if (shape === 'cube' && a > 0) vol = a ** 3;
    else if (shape === 'box' && a > 0 && b > 0 && c > 0) vol = a * b * c;
    else if (shape === 'sphere' && a > 0) vol = 4 / 3 * Math.PI * a ** 3;
    else if (shape === 'cylinder' && a > 0 && b > 0) vol = Math.PI * a * a * b;
    else return reply(err(usage));
    await reply(card('VOLUME', [['Shape', shape], ['Volume', Math.round(vol * 1e6) / 1e6]]));
  }
};
