import ClubDetailLayout from '../../components/ClubDetail/ClubDetailLayout.jsx'
import { getClubById } from '../../data/clubs.js'

const club = getClubById('vortex-motorsports')

/**
 * Planned sections for Vortex Motorsports.
 * Add, remove, or reorder items in this array as content is supplied.
 * Replace `content: null` with structured data when ready.
 */
const SECTIONS = [
  {
    id: 'overview',
    type: 'richText',
    eyebrow: 'Overview',
    title: 'Club Introduction & Overview',
    placeholderText: 'Club introduction and overview for Vortex Motorsports will be added here.',
    content: null,
  },
  {
    id: 'about',
    type: 'richText',
    eyebrow: 'Background',
    title: 'About the Club',
    placeholderText: 'Detailed background and history about Vortex Motorsports will be added here.',
    content: null,
  },
  {
    id: 'vision',
    type: 'list',
    eyebrow: 'Direction',
    title: 'Vision & Objectives',
    placeholderText: 'Vision statement and engineering objectives for Vortex Motorsports will be added here.',
    content: null,
  },
  {
    id: 'vehicle',
    type: 'specs',
    eyebrow: 'Engineering',
    title: 'Vehicle Information & Technical Details',
    placeholderText: 'Formula Student / FSAE vehicle specifications and technical details will be added here.',
    content: null,
  },
  {
    id: 'projects',
    type: 'cards',
    eyebrow: 'R&D',
    title: 'Projects & Engineering Work',
    placeholderText: 'Projects, subsystem design, and engineering work will be added here.',
    content: null,
  },
  {
    id: 'achievements',
    type: 'cards',
    eyebrow: 'Competitions',
    title: 'Achievements & Competition Participation',
    placeholderText: 'Competition participation records and achievements will be added here.',
    content: null,
  },
  {
    id: 'team',
    type: 'team',
    eyebrow: 'People',
    title: 'Team Members & Team Structure',
    placeholderText: 'Team roster, leads, and organizational structure will be added here.',
    content: null,
  },
  {
    id: 'events',
    type: 'cards',
    eyebrow: 'Activities',
    title: 'Events & Activities',
    placeholderText: 'Workshops, unveilings, testing days, and club activities will be added here.',
    content: null,
  },
  {
    id: 'gallery',
    type: 'gallery',
    eyebrow: 'Media',
    title: 'Image Gallery',
    placeholderText: 'Club photographs and track media will be added here.',
    content: null,
  },
]

export default function VortexMotorsports() {
  return <ClubDetailLayout club={club} sections={SECTIONS} />
}
