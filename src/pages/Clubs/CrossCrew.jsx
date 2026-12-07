import ClubDetailLayout from '../../components/ClubDetail/ClubDetailLayout.jsx'
import SeasonCard from '../../components/SeasonCard.jsx'
import { getClubById } from '../../data/clubs.js'
import { wix } from '../../data/content.js'

const club = getClubById('cross-crew')

// BAJA SAEINDIA history from the old SAE Amrita site.
const HERITAGE = [
  {
    year: '2013',
    event: 'BAJA SAEINDIA',
    car: 'Haya',
    result: '40th of 276 teams',
    detail: 'One of only two teams from Kerala to reach the finale',
    image: wix('fde18f_7f35dfe26226437a90277b596cba1de1.jpg', 640, 400),
  },
  {
    year: '2014',
    event: 'BAJA SAEINDIA',
    car: 'Airavat',
    result: '38th of 367 teams',
    detail: 'The only team from Kerala to reach the finale',
    image: wix('fde18f_a446030c061d4dff8b2c95ee1c9e2dbe.jpg', 640, 400),
  },
  {
    year: '2015',
    event: 'BAJA SAEINDIA',
    car: 'Nandi',
    result: 'Third BAJA build',
    detail: 'February 2015 season',
    image: wix('fde18f_91f94a8de22a41c9812edcd48ac245a7.jpg', 640, 400),
  },
]

const SECTIONS = [
  {
    id: 'overview',
    type: 'richText',
    eyebrow: 'Overview',
    title: 'Built for rough terrain',
    content: {
      paragraphs: [
        'Cross Crew is the off-road team of SAE Amritapuri. The team designs and builds rugged all-terrain vehicles in the BAJA tradition: small single-seat buggies that have to survive rocks, mud, jumps and hours of endurance racing.',
        'It continues a strong chapter heritage. SAE Amritapuri’s BAJA teams, each 25 members strong, raced at the national NATRIP facility in Indore and twice reached the finale, fully funded by the Amritanandamayi Math.',
      ],
    },
  },
  {
    id: 'what-we-do',
    type: 'list',
    eyebrow: 'Engineering',
    title: 'What the team builds',
    content: {
      items: [
        { title: 'Roll cage', text: 'Chassis and roll-cage design for strength, safety and low weight.' },
        { title: 'Suspension', text: 'Long-travel suspension that keeps the wheels planted over rough ground.' },
        { title: 'Drivetrain', text: 'Engine, CVT and gearbox set up for torque and climbing ability.' },
        { title: 'Endurance', text: 'Testing for the hill climb, manoeuvrability and endurance events.' },
      ],
    },
  },
  {
    id: 'heritage',
    eyebrow: 'Competitions',
    title: 'BAJA heritage',
    render: () => (
      <div className="legacy__grid">
        {HERITAGE.map((season) => (
          <SeasonCard key={season.year} season={season} />
        ))}
      </div>
    ),
  },
  {
    id: 'updates',
    type: 'richText',
    eyebrow: 'Team',
    title: 'Team, vehicles & season updates',
    placeholderText: 'Team members, the current vehicle, results and photos will be added here soon.',
    content: null,
  },
]

export default function CrossCrew() {
  return <ClubDetailLayout club={club} sections={SECTIONS} />
}
