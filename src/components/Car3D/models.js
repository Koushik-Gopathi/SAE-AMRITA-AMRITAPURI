import { useGLTF } from '@react-three/drei'

/**
 * 3D model for the loader and home hero (F1 race car).
 *
 * size  length of the model's longest side in scene units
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
]

export function nextHeroModel() {
  return HERO_MODELS[0]
}

export const HERO_FOV = 30
export const HERO_BASE_CAM_POS = [6.5, 2.6, 7.5]

/**
 * Computes responsive 3/4 F1 hero camera coordinates so the full 6-unit car
 * stays unclipped inside its container at every viewport aspect ratio.
 */
export function computeHeroCamPos(aspect = 1) {
  const heroScale = Math.max(1.16, 1.36 / Math.max(aspect, 0.45))
  return [
    HERO_BASE_CAM_POS[0] * heroScale,
    HERO_BASE_CAM_POS[1] * heroScale,
    HERO_BASE_CAM_POS[2] * heroScale,
  ]
}

// Chosen once per page load so the loader and home hero share the exact same 3D car.
let modelThisLoad = null
export function chooseHeroModel() {
  if (!modelThisLoad) {
    modelThisLoad = HERO_MODELS[0]
    if (modelThisLoad?.url) {
      useGLTF.preload(modelThisLoad.url)
    }
  }
  return modelThisLoad
}
