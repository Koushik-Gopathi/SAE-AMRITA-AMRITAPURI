
/**
 * Club metadata for the Clubs showcase and the club detail headers.
 *
 * Images live in `public/images/`:
 *   logos/  — club logos (`logo`)
 *   cars/   — vehicle photos (`photo`, shown dimmed behind the logo)
 * A club with no `logo` shows its name as a wordmark instead.
 */

export const CLUBS = [
  {
    id: 'vortex-motorsports',
    name: 'Vortex Motorsports',
    teamName: 'Vortex Amrita Racing',
    category: 'Formula Student · FSAE',
    focus: 'Formula Student / FSAE-style formula race cars',
    shortDescription:
      'Our Formula Student team. Thirty engineers designing, building and racing a formula-style car for SAE SUPRA 2027, carrying a motorsport lineage that began in 2011.',
    path: '/clubs/vortex-motorsports',
    discipline: 'formula',
    logo: '/images/logos/vortex-racing.webp',
    logoShape: 'wide',
    photo: '/images/cars/formula-hybrid-2019.jpg',
  },
  {
    id: 'asphalt-racing',
    name: 'Asphalt Racing',
    teamName: 'Asphalt Racing Amrita',
    category: 'Go-Kart Racing',
    focus: 'Go-kart design, fabrication and racing',
    shortDescription:
      'The go-karting team. Students design, fabricate and race karts at national championships, and the foundation the Vortex formula programme was built on.',
    path: '/clubs/asphalt-racing',
    discipline: 'kart',
    logo: '/images/logos/asphalt-racing.webp',
    logoShape: 'round',
    photo: '/images/cars/asphalt-kart.jpg',
    photoPosition: 'center 56%',
  },
  {
    id: 'cross-crew',
    name: 'Cross Crew',
    teamName: 'Cross Crew Amrita',
    category: 'Off-Road Vehicles',
    focus: 'All-terrain off-road vehicles (BAJA)',
    shortDescription:
      'The off-road team. Rugged all-terrain buggies built to survive endurance, suspension and manoeuvrability tests, continuing the chapter’s BAJA SAEINDIA heritage.',
    path: '/clubs/cross-crew',
    discipline: 'offroad',
    logo: '/images/logos/cross_crew.webp',
    logoShape: 'wide',
    photo: '/images/cars/cross-crew-bike-big.webp',
    photoPosition: 'center center',
  },
]

export function getClubById(id) {
  return CLUBS.find((club) => club.id === id) || null
}
