/**
 * Club metadata for the Clubs showcase page and club detail headers.
 *
 * HOW TO REPLACE PLACEHOLDER PHOTOGRAPHS:
 * 1. Put your supplied club image files into `public/images/clubs/`
 *    (for example: `public/images/clubs/vortex-motorsports.jpg`)
 *    OR import them directly in this file.
 * 2. Set `coverImage` on each club below to the image path or imported asset,
 *    e.g. `coverImage: '/images/clubs/vortex-motorsports.jpg'`.
 * 3. Leaving `coverImage: null` displays the styled placeholder frame.
 */

export const CLUBS = [
  {
    id: 'vortex-motorsports',
    index: '01',
    name: 'Vortex Motorsports',
    category: 'Formula Student · FSAE',
    focus: 'Formula Student / FSAE-style Formula Cars',
    shortDescription: 'Focus: Formula Student / FSAE-style Formula Cars.',
    path: '/clubs/vortex-motorsports',
    discipline: 'formula',
    coverImage: null,
    placeholderLabel: 'Vortex Motorsports — Formula Car Photo Placeholder',
    suggestedImagePath: '/images/clubs/vortex-motorsports.jpg',
  },
  {
    id: 'asphalt-racing',
    index: '02',
    name: 'Asphalt Racing',
    category: 'Go-Kart Racing',
    focus: 'Go-Kart Racing',
    shortDescription: 'Focus: Go-Kart Racing.',
    path: '/clubs/asphalt-racing',
    discipline: 'kart',
    coverImage: null,
    placeholderLabel: 'Asphalt Racing — Go-Kart Photo Placeholder',
    suggestedImagePath: '/images/clubs/asphalt-racing.jpg',
  },
  {
    id: 'cross-crew',
    index: '03',
    name: 'Cross Crew',
    category: 'Off-Road Vehicles',
    focus: 'Off-Road Vehicles',
    shortDescription: 'Focus: Off-Road Vehicles.',
    path: '/clubs/cross-crew',
    discipline: 'offroad',
    coverImage: null,
    placeholderLabel: 'Cross Crew — Off-Road Vehicle Photo Placeholder',
    suggestedImagePath: '/images/clubs/cross-crew.jpg',
  },
]

export function getClubById(id) {
  return CLUBS.find((club) => club.id === id) || null
}
