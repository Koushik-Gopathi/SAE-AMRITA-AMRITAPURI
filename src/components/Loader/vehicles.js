import { chooseHeroModel } from '../Car3D/models.js'

/**
 * Uses the exact same 3D model chosen for the Home hero on this page load
 * so the loader can rotate, tilt the camera, and drive the model straight onto
 * the main website without switching vehicles mid-transition.
 */
export function chooseLoaderVehicle() {
  const model = chooseHeroModel()
  return {
    id: model.id,
    type: '3d',
    model,
  }
}
