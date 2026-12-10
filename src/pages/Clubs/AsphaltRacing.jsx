import ClubDetailLayout from '../../components/ClubDetail/ClubDetailLayout.jsx'
import SeasonCard from '../../components/SeasonCard.jsx'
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

const SECTIONS = [
  {
    id: 'overview',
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
    render: () => (
      <div className="legacy__grid">
        {HERITAGE.map((season) => (
          <SeasonCard key={season.year} season={season} details />
        ))}
      </div>
    ),
  },
  {
    id: 'updates',
    type: 'richText',
    eyebrow: 'Team',
    title: 'Team, karts & season updates',
    placeholderText: 'Team members, current kart specifications, results and photos will be added here soon.',
    content: null,
  },
]

export default function AsphaltRacing() {
  return <ClubDetailLayout club={club} sections={SECTIONS} />
}
