// Each outer group is one original mark. Every field in a group must match.
const number = (label, value, unit = '', tolerance = 0, required = false) =>
  ({label, value, unit, tolerance, required});
const converted = (label, value, unit) => ({...number(label, value, unit), canonical: true});
const written = (label, ...accept) => ({label, accept});
const formula = (label, ...accept) => ({label, accept, formula: true});
const oneEach = (...fields) => fields.map(field => [field]);
const heat = (mass, delta, energy) => oneEach(
  converted('Converted mass', mass, 'kg'),
  formula('Substitution for energy', `${mass}*4200*${delta}`),
  number('Energy needed', energy, 'J')
);
const latent = (mass, latentHeat, energy) => oneEach(
  converted('Converted mass', mass, 'kg'),
  formula('Substitution for energy', `${mass}*${latentHeat}`),
  number('Energy transferred', energy, 'J')
);
const heater = energy => oneEach(
  formula('Equation for energy', 'E=Pt', 'E=P*t', 'energy=power*time', 'P*t', 'Pt'),
  number('Energy transferred', energy, 'J')
);
const factors = (start, end, startLabel, endLabel) =>
  [number(startLabel, start, 'min'), number(endLabel, end, 'min')];

export const workbookRules = {
  1: {
    '1.1': oneEach(
      written('Temperature', 'measure of mean particle kinetic energy', 'measure of the average kinetic energy of the particles', 'average kinetic energy of particles', 'mean kinetic energy of particles', 'temperature measures the average kinetic energy of particles'),
      written('Kinetic contribution to internal energy', 'total kinetic energy', 'sum of the kinetic energies of all particles', 'total particle kinetic energy'),
      written('Other contribution to internal energy', 'total potential energy', 'total potential energy of all particles', 'sum of the potential energies of all particles')
    ),
    '1.2': [
      [number('A total', 24)], [number('B total', 21)],
      [number('A mean', 4), number('B mean', 7)],
      [written('Hotter sample', 'B', 'sample B', 'B is hotter')]
    ],
    E04: oneEach(
      written('Direction of heating', 'from 70°C to 30°C', '70°C to 30°C', '70 to 30', 'hot to cold', 'from the hotter block to the colder block'),
      written('Reason', 'temperature difference', 'because of the temperature difference', 'because the blocks are at different temperatures')
    )
  },
  2: {
    E07: oneEach(
      written('Change in mean kinetic energy', 'decreases', 'falls', 'goes down', 'mean kinetic energy decreases'),
      written('Effect on temperature', 'decreases', 'falls', 'goes down', 'temperature decreases')
    )
  },
  3: {
    '3.1': [factors(2, 5, 'Melting starts', 'Melting ends'), factors(9, 15, 'Boiling starts', 'Boiling ends')],
    '3.2': oneEach(
      written('States at 4 minutes', 'solid and liquid', 'liquid and solid', 'solid + liquid', 'liquid + solid', 'solid, liquid', 'liquid, solid'),
      written('States at 12 minutes', 'liquid and gas', 'gas and liquid', 'liquid and vapour', 'vapour and liquid', 'liquid + gas', 'gas + liquid', 'liquid, gas', 'gas, liquid')
    ),
    E09: oneEach(
      written('Relationship at equal mass and power', 'L is proportional to time', 'specific latent heat is proportional to time', 'directly proportional', 'L is directly proportional to time'),
      number('Ratio of B to A', 2.5)
    ),
    E10: oneEach(
      number('Gradient of A', 0.5, '°C/s'), number('Gradient of B', 0.25, '°C/s'),
      written('Relationship between specific heat capacity and gradient', 'inversely proportional', 'specific heat capacity is inversely proportional to gradient', 'c is inversely proportional to gradient'),
      number('Ratio of B to A specific heat capacity', 2)
    ),
    E11: heater(9000)
  },
  4: {
    '4.1': heat(0.15, 30, 18900),
    '4.2': heat(0.6, 50, 126000),
    '4.3': heat(0.08, 80, 26880),
    '4.4': heat(1.25, 20, 105000),
    E13: oneEach(formula('Equation for energy transferred', 'E=mcΔT', 'E=m*c*ΔT', 'E=m*c*dT', 'E=m*c*(changeintemperature)', 'energy=mass*specificheatcapacity*temperaturechange'), number('Energy released', 3780, 'J'))
  },
  5: {
    '5.1': [
      [converted('Converted energy', 6900, 'J'), converted('Converted mass', 0.3, 'kg')],
      [formula('Substitution for specific heat capacity', '6900/(0.3*25)', '6900/7.5')],
      [number('Specific heat capacity', 920, 'SHC')]
    ],
    '5.2': oneEach(
      converted('Converted energy', 18900, 'J'),
      formula('Substitution for mass', '18900/(4200*15)', '18900/63000'),
      number('Mass', 0.3, 'kg')
    ),
    '5.3': oneEach(
      converted('Converted energy', 13500, 'J'),
      formula('Substitution for temperature change', '13500/(2*450)', '13500/900'),
      number('Temperature drop', 15, '°C'),
      number('Final temperature', 65, '°C')
    ),
    E17: oneEach(formula('Substitution for specific heat capacity', '4800/(0.2*30)', '4800/6'), number('Specific heat capacity', 800, 'SHC')),
    E19: oneEach(converted('Converted energy', 8100, 'J'), converted('Converted mass', 0.6, 'kg'),
      formula('Substitution for specific heat capacity', '8100/(0.6*15)', '8100/9'), number('Specific heat capacity', 900, 'SHC'))
  },
  6: {
    '6.2': latent(0.35, 334000, 116900),
    '6.3': latent(0.025, 2258000, 56450),
    '6.4': oneEach(
      converted('Converted energy', 83500, 'J'),
      formula('Substitution for mass', '83500/334000'),
      number('Mass', 0.25, 'kg')
    ),
    E21: [
      [formula('Substitution for mass', '40080/334000', 'm=E/L'), number('Mass before conversion', 0.12, 'kg', 0, true)],
      [number('Mass in grams', 120, 'g', 0, true)]
    ],
    E22: [
      [formula('Substitution for mass', '180640/2258000', 'm=E/L'), number('Mass before conversion', 0.08, 'kg', 0, true)],
      [number('Mass in grams', 80, 'g', 0, true)]
    ]
  },
  7: {
    '7.1': [
      [formula('Substitution for heating the ice', '0.4*2030*15')],
      [formula('Substitution for melting the ice', '0.4*334000')],
      [number('Heating energy', 12180, 'J'), number('Melting energy', 133600, 'J')],
      [number('Total energy', 145780, 'J')]
    ],
    '7.2': [
      [formula('Substitution for heating ice', '0.2*2030*10')],
      [formula('Substitution for melting', '0.2*334000')],
      [formula('Substitution for heating liquid water', '0.2*4200*100')],
      [number('Ice heating energy', 4060, 'J'), number('Melting energy', 66800, 'J'), number('Water heating energy', 84000, 'J')],
      [number('Total energy', 154860, 'J')]
    ],
    '7.3': oneEach(
      formula('Equation for vaporisation energy', 'E=mL', 'E=m*L', 'mL', 'm*L', 'energy=mass*specificlatentheat'),
      formula('Substitution for vaporisation energy', '0.2*2258000'),
      number('Additional energy', 451600, 'J')
    )
  },
  8: {
    '8.1': oneEach(number('Temperature drop', 40, '°C'), formula('Substitution for energy', '0.3*4200*40'), number('Energy released', 50400, 'J')),
    '8.2': oneEach(formula('Equation for mass', 'm=E/L', 'E/L', 'mass=energy/specificlatentheat'), formula('Substitution for mass', '50400/334000'), number('Mass melted', 0.1509, 'kg', 0.0001)),
    E29: oneEach(number('Energy released by the water', 16800, 'J'), number('Mass melted', 0.0503, 'kg', 0.00005)),
    E31: oneEach(number('Energy released by the water', 31500, 'J'), number('Mass melted', 0.09431, 'kg', 0.000005))
  },
  9: {
    E33: oneEach(
      written('Can evaporation occur at the boiling point?', 'yes', 'yes it can'),
      written('What can the molecules do?', 'surface molecules can still escape', 'molecules can still escape from the liquid surface', 'molecules can still escape from the liquid surface at its boiling point', 'particles can still escape from the surface')
    )
  },
  10: {
    E40: oneEach(
      number('Average rate for dish A', 2, 'g/min'), number('Average rate for dish B', 1.5, 'g/min'),
      written('How dish B’s rate changes', 'decreases', 'decreases over time', 'b rate decreases', 'dish b slows down'),
      written('Why the initial rate may mislead', 'it does not represent the full interval', 'the initial rate is not representative of the full interval', 'it overestimates the average rate for b', 'it is higher than the average rate for dish b')
    )
  },
  11: {
    E41: oneEach(
      written('Air with greater capacity', 'warm', 'warm air', 'warmer air'),
      written('Reason at saturation', 'saturation vapour concentration increases with temperature', 'the saturation water vapour concentration increases with temperature', 'warmer air has a higher saturation vapour concentration')
    )
  },
  12: {
    '12.1': oneEach(number('Evaporation at the start', 30, 'W'), number('Evaporation halfway', 480, 'W')),
    '12.2': oneEach(
      number('Total rate halfway', 800, 'W'),
      formula('Calculation for the evaporation percentage', '480/800*100', '(480/800)*100', '480/(480+320)*100', '480/(320+480)*100'),
      number('Evaporation percentage', 60, '%')
    ),
    E45: [
      [number('Evaporation percentage at rest', 25, '%')], [number('Evaporation percentage when running', 70, '%')],
      [number('Total rate at rest', 200, 'W'), number('Total rate when running', 500, 'W')],
      [number('Running to rest total rate ratio', 2.5)]
    ],
    E48: heater(60000)
  },
  13: {
    E51: oneEach(written('Horizontal axis', 'time', 'time in seconds', 'time (s)', 'time (min)'), written('Vertical axis', 'temperature', 'temperature in degrees celsius', 'temperature (°C)')),
    E52: oneEach(number('Plateau duration', 360, 's'), number('Energy transferred', 14400, 'J'), formula('Equation for specific latent heat', 'L=E/m', 'E/m', 'specificlatentheat=energy/mass'), number('Specific latent heat', 120000, 'J/kg'))
  },
  14: {
    E53: oneEach(number('Energy required to melt all the ice', 66800, 'J'),
      written('Compare with the energy supplied', '50000 J is insufficient', '50 kJ is insufficient', 'not enough energy is supplied', 'the required energy is greater than 50 kJ')),
    E54: oneEach(
      written('Temperature change during boiling', 'no temperature change', 'zero', 'temperature remains constant', 'no change'),
      written('Quantity to use instead', 'specific latent heat', 'specific latent heat of vaporisation', 'latent heat')
    ),
    E57: oneEach(number('Mass melted', 0.2395, 'kg', 0.00005), number('Mass remaining', 0.1605, 'kg', 0.00005))
  },
  15: {
    E61: oneEach(number('Time in seconds', 300, 's', 0, true), number('Energy supplied', 18000, 'J')),
    E62: oneEach(formula('Percentage efficiency calculation', '15/20*100', '(15/20)*100', '15000/20000*100', '(15000/20000)*100'), number('Efficiency', 75, '%')),
    E64: oneEach(number('Net power', 100, 'W'), number('Time', 300, 's'))
  }
};
