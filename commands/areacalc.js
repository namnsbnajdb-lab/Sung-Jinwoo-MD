const { card, err } = require('../lib/ui');
module.exports = {
  name: 'areacalc', alias: ['shapearea', 'areacalculator'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const shape = (args[0] || '').toLowerCase(); const a = Number(args[1]); const b = Number(args[2]);
    const usage = `Use: ${config.prefix}areacalc circle <radius> | square <side> | rectangle <l> <w> | triangle <base> <height>`;
    let area;
    if (shape === 'circle' && a > 0) area = Math.PI * a * a;
    else if (shape === 'square' && a > 0) area = a * a;
    else if (shape === 'rectangle' && a > 0 && b > 0) area = a * b;
    else if (shape === 'triangle' && a > 0 && b > 0) area = a * b / 2;
    else return reply(err(usage));
    await reply(card('AREA', [['Shape', shape], ['Area', Math.round(area * 1e6) / 1e6]]));
  }
};
