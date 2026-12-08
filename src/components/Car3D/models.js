/**
 * 3D models for the home hero. They take turns in this order on each page load:
 * F1 car → bike → rocket → F1 car → …
 * Add a model here (file in /public/models) to put it into the rotation.
 *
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
    url: '/models/sport-bike.glb',
    size: 4.6,
    click: 'wheelie',
    hint: 'Drag to rotate · Click to pull a wheelie',
  },
  {
    id: 'rocket',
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

const TURN_KEY = 'sae-hero-model'

// Next model in the loop. The position is remembered in the visitor's browser;
// the first visit (or a browser that blocks storage) starts with the F1 car.
export function nextHeroModel() {
  let index = 0
  try {
    const last = HERO_MODELS.findIndex((m) => m.id === localStorage.getItem(TURN_KEY))
    index = last === -1 ? 0 : (last + 1) % HERO_MODELS.length
    localStorage.setItem(TURN_KEY, HERO_MODELS[index].id)
  } catch {
    index = 0
  }
  return HERO_MODELS[index]
}
