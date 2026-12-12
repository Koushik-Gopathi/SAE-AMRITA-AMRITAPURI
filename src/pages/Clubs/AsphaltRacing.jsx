import ClubDetailLayout from '../../components/ClubDetail/ClubDetailLayout.jsx'
import SeasonCard from '../../components/SeasonCard.jsx'
import VortexSpiral from '../../components/VortexSpiral/VortexSpiral.jsx'
import { getClubById } from '../../data/clubs.js'
import { wix } from '../../data/content.js'

const club = getClubById('asphalt-racing')

// Kart history from the old SAE Amrita site. More seasons will be added as the team shares them.
const HERITAGE = [
  {
    year: '2014',
    event: 'National ECOkart Championship',
    car: 'Snipe',
    result: '18th overall',
    detail: 'Shortlisted in the top 5 for Best Innovation',
    image: wix('fde18f_cef06ea86df3465b8ca7281e4d34eb24.jpg', 640, 400),
  },
]

// Cards for the 3D "through the years" spiral (same component as the Vortex page).
// Only one kart season is on record so far; add more cards here as the team shares them.
const SPIRAL = [
  {
    id: 'kart-2014',
    brand: 'ECOkart 2014',
    title: 'Snipe · 18th overall',
    headline: '2014\nECOKART.',
    layout: 'full',
    color: '#E3B21B',
    ink: '#1A1505',
    fy: 0.5,
    photo: wix('fde18f_cef06ea86df3465b8ca7281e4d34eb24.jpg', 1280, 800),
    role: 'Kart: Snipe',
    channels: 'National ECOkart Championship 2014',
    year: '2014',
    stats: [
      { value: '18th', label: 'Overall' },
      { value: 'Top 5', label: 'Shortlisted for Best Innovation' },
    ],
    caseText: 'Snipe finished 18th overall at the 2014 National ECOkart Championship and was shortlisted in the top 5 for Best Innovation.',
  },
]

const SECTIONS = [
  {
    id: 'overview',
    motion: 'split',
    type: 'richText',
    eyebrow: 'Overview',
    title: 'Go-kart racing at Amritapuri',
    content: {
      paragraphs: [
        'Asphalt Racing is the go-karting team of SAE Amritapuri. Students design, fabricate and race their own karts, taking a machine from first sketch to the grid at national karting championships.',
        'Karting is where many of the chapter’s engineers first learn to build a race vehicle, and Asphalt Racing Amrita laid the foundations on which the Vortex formula programme was later built.',
      ],
      photos: [{ src: HERITAGE[0].image, alt: 'The 2014 kart, Snipe' }],
    },
  },
  {
    id: 'what-we-do',
    motion: 'stack',
    type: 'list',
    eyebrow: 'Engineering',
    title: 'What the team builds',
    content: {
      items: [
        { title: 'Chassis', text: 'Kart frame design, analysis and fabrication.' },
        { title: 'Powertrain', text: 'Engine and transmission integration, tuning and cooling.' },
        { title: 'Steering & brakes', text: 'Steering geometry, braking systems and driver ergonomics.' },
        { title: 'Racing', text: 'Testing, driver training and competing at national kart championships.' },
      ],
    },
  },
  {
    id: 'heritage',
    eyebrow: 'Competitions',
    title: 'Kart heritage',
    // Same 3D spiral as the Vortex "Cars through the years" section.
    render: () => <VortexSpiral cars={SPIRAL} noun="karts" />,
  },
  {
    id: 'updates',
    motion: 'zoom',
    zoomBackdrop: { src: HERITAGE[0].image, alt: 'The 2014 kart, Snipe' },
    type: 'richText',
    eyebrow: 'Team',
    title: 'Team, karts & season updates',
    placeholderText: 'Team members, current kart specifications, results and photos will be added here soon.',
    content: null,
  },
]

export default function AsphaltRacing() {
  return <ClubDetailLayout club={club} sections={SECTIONS} motion />
}
