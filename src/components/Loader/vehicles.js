import { useGLTF } from '@react-three/drei'
import { HERO_MODELS } from '../Car3D/models.js'

const LOADER_TURN_KEY = 'sae-loader-vehicle'

const findHeroModel = (id) => HERO_MODELS.find((m) => m.id === id)

/**
 * Four vehicles rotated in a continuous loop across page loads/refreshes:
 * Rocket -> Sport Bike -> Top-Down SVG -> 3D F1 Car -> Rocket -> ...
 * Reuses the exact three 3D hero models from the Home page plus the existing TopDownCar SVG.
 */
export const LOADER_VEHICLES = [
  { id: 'rocket', type: '3d', model: findHeroModel('rocket'), targetLength: 150 },
  { id: 'bike', type: '3d', model: findHeroModel('bike'), targetLength: 136 },
  { id: 'topdown', type: 'svg' },
  { id: 'f1', type: '3d', model: findHeroModel('f1'), targetLength: 148 },
]

function nextLoaderVehicle() {
  let index = 0
  try {
    const last = LOADER_VEHICLES.findIndex((v) => v.id === localStorage.getItem(LOADER_TURN_KEY))
    index = last === -1 ? 0 : (last + 1) % LOADER_VEHICLES.length
    localStorage.setItem(LOADER_TURN_KEY, LOADER_VEHICLES[index].id)
  } catch {
    index = 0
  }
  return LOADER_VEHICLES[index]
}

let vehicleThisLoad = null

export function chooseLoaderVehicle() {
  if (!vehicleThisLoad) {
    const forced =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('loader') : null
    vehicleThisLoad = LOADER_VEHICLES.find((v) => v.id === forced) || nextLoaderVehicle()
    if (vehicleThisLoad.type === '3d' && vehicleThisLoad.model?.url) {
      useGLTF.preload(vehicleThisLoad.model.url)
    }
  }
  return vehicleThisLoad
}
