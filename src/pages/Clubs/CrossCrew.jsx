import ClubDetailLayout from '../../components/ClubDetail/ClubDetailLayout.jsx'
import { getClubById } from '../../data/clubs.js'

const club = getClubById('cross-crew')

/**
 * Planned sections for Cross Crew.
 * Add, remove, or reorder items in this array as content is supplied.
 * Replace `content: null` with structured data when ready.
 */
const SECTIONS = [
  {
    id: 'overview',
    type: 'richText',
    eyebrow: 'Overview',
    title: 'Club Introduction & Overview',
    placeholderText: 'Club introduction and overview for Cross Crew will be added here.',
    content: null,
  },
  {
    id: 'about',
    type: 'richText',
    eyebrow: 'Background',
    title: 'About the Club',
    placeholderText: 'Detailed background and history about Cross Crew will be added here.',
    content: null,
  },
  {
    id: 'vision',
    type: 'list',
    eyebrow: 'Direction',
    title: 'Vision & Objectives',
    placeholderText: 'Vision statement and engineering objectives for Cross Crew will be added here.',
    content: null,
  },
  {
    id: 'vehicle',
    type: 'specs',
    eyebrow: 'Engineering',
    title: 'Vehicle Information & Technical Details',
    placeholderText: 'Off-road vehicle specifications and technical details will be added here.',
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
    placeholderText: 'Workshops, off-road testing, and club activities will be added here.',
    content: null,
  },
  {
    id: 'gallery',
    type: 'gallery',
    eyebrow: 'Media',
    title: 'Image Gallery',
    placeholderText: 'Club photographs and off-road media will be added here.',
    content: null,
  },
]

export default function CrossCrew() {
  return <ClubDetailLayout club={club} sections={SECTIONS} />
}
