const { card, err } = require('../lib/ui');
module.exports = {
  name: 'fuelcalc', alias: ['fuelcost', 'mileage'], category: 'TOOLS',
  run: async ({ args, reply, config }) => {
    const dist = Number(args[0]); const perLitre = Number(args[1]); const price = Number(args[2]);
    if (!(dist > 0) || !(perLitre > 0) || !(price >= 0)) return reply(err(`Use: ${config.prefix}fuelcalc <distance km> <km per litre> <price per litre>`));
    const litres = dist / perLitre;
    const r = n => Math.round(n * 100) / 100;
    await reply(card('FUEL', [['Distance', dist + ' km'], ['Fuel needed', r(litres) + ' L'], ['Total cost', r(litres * price)], ['Cost per km', r(litres * price / dist)]]));
  }
};
