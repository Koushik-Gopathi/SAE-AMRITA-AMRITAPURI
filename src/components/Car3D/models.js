/**
 * 3D models for the home hero. Visitors flip through them with the
 * previous / next buttons, in this order. Add a model here (file in
 * /public/models) to add it to the hero.
 *
 * name     shown under the model, next to the previous / next buttons
 * size     length of the model's longest side (or `fitAxis`) in scene units
 * click    what a click does: 'livery' (rev + repaint), 'wheelie', 'launch'
 *
 * Credits (see public/models/CREDITS.md):
 *   sport-bike.glb  "Red Sport Bike Motorcycle", Mint.gg, CC0
 *   launch-rocket.glb  "Rocket With Side Boosters", Mint.gg, CC0
 */
export const HERO_MODELS = [
  {
    id: 'f1',
    name: 'Formula car',
    url: '/models/f1.glb',
    size: 6,
    click: 'livery',
    hint: 'Drag to rotate · Click to rev & change livery',
    driver: true,
    // Part names inside this particular model.
    wheels: ['WHEEL_LF', 'WHEEL_RF', 'WHEEL_LR', 'WHEEL_RR'],
    // Paint materials in the model, and the liveries a click cycles through.
    // All in the site palette: SAE red, near-black, white (and the light-theme navy).
    paintMaterials: {
      primary: 'EXT_PAINT_PRIMARY',
      secondary: 'EXT_PAINT_SECONDARY',
      accent: 'EXT_PAINT_ACCENT',
    },
    liveries: [
      { primary: '#d90000', secondary: '#0b0b0d', accent: '#f5f5f5' },
      { primary: '#0b0b0d', secondary: '#d90000', accent: '#f5f5f5' },
      { primary: '#f5f5f5', secondary: '#d90000', accent: '#0b0b0d' },
      { primary: '#172033', secondary: '#d90000', accent: '#f5f5f5' },
    ],
  },
  {
    id: 'bike',
    name: 'Sport bike',
    url: '/models/sport-bike.glb',
    size: 4.6,
    click: 'wheelie',
    hint: 'Drag to rotate · Click to pull a wheelie',
  },
  {
    id: 'rocket',
    name: 'Rocket',
    url: '/models/launch-rocket.glb',
    size: 4.4,
    fitAxis: 'y',
    click: 'launch',
    hint: 'Drag to rotate · Click to launch',
    // "SAE" painted on the white upper stage (model units: that stage is a
    // cylinder of radius ~0.121 between y 0.45 and 0.75), on both sides.
    lettering: { text: 'SAE', color: '#d90000', y: 0.6, radius: 0.1245, height: 0.12, arc: 1.9, sides: 2 },
  },
]
