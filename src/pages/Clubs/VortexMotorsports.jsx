import ClubDetailLayout from '../../components/ClubDetail/ClubDetailLayout.jsx'
import SeasonCard from '../../components/SeasonCard.jsx'
import { getClubById } from '../../data/clubs.js'
import { legacy } from '../../data/content.js'

const club = getClubById('vortex-motorsports')

/**
 * Vortex Motorsports content, from the Vortex Amrita Racing sponsorship proposal (2027).
 * Section `type`s are rendered by ClubDetailLayout; `render` overrides that for custom blocks.
 */
const SECTIONS = [
  {
    id: 'overview',
    type: 'richText',
    eyebrow: 'Overview',
    title: 'Forged by experience. Driven by innovation.',
    content: {
      paragraphs: [
        'Vortex Amrita Racing is the Formula Student team of SAE Amritapuri. It is not just a racing team but a performance-driven engineering platform built to compete, validate and lead, designing and building a formula-style race car for SAE SUPRA 2027.',
        'The team carries forward a motorsport legacy of more than 15 years at Amrita Vishwa Vidyapeetham. Built on the foundations of Asphalt Racing Amrita, it brings accumulated experience, technical maturity and a renewed focus on performance-driven engineering. That legacy is defined less by history than by the standards, processes and engineering discipline carried into every new season.',
      ],
    },
  },
  {
    id: 'about',
    type: 'richText',
    eyebrow: 'Who we are',
    title: 'Thirty engineers, six disciplines',
    content: {
      paragraphs: [
        'Vortex is a 30-member interdisciplinary team of students from mechanical, automotive, electrical, electronics, computer science and management backgrounds. Every member contributes directly to design, fabrication, testing, validation and race operations. Every phase of development, from concept and simulation to fabrication, testing and on-track validation, is carried out entirely by the team.',
        'The team grew out of SAE Amrita, the SAEINDIA student chapter at Amritapuri, and its journey includes SAE SUPRA, IIT Kharagpur Kshitij and Formula Hybrid. Beyond racing, Vortex is a platform for applied engineering, hands-on innovation and professional growth, preparing its members for the automotive and mobility industries.',
      ],
    },
  },
  {
    id: 'vision',
    type: 'list',
    eyebrow: 'Direction',
    title: 'Vision & approach',
    content: {
      items: [
        {
          title: 'Competition is a proving ground',
          text: 'Each subsystem is developed under real constraints, tested under pressure and refined through data-driven decisions. Every design choice is justified on track as well as on paper.',
        },
        {
          title: 'Building for the future',
          text: 'Alongside the internal-combustion competition programme, the team is laying the groundwork for next-generation electric and advanced vehicle platforms.',
        },
        {
          title: 'Reliability, efficiency, performance',
          text: 'Those three priorities guide every subsystem, so the car is quick and also finishes the race.',
        },
      ],
    },
  },
  {
    id: 'vehicle',
    type: 'specs',
    eyebrow: 'Engineering',
    title: 'The 2027 car',
    content: {
      name: 'Built for the track: SAE SUPRA 2027',
      summary:
        'A high-performance formula-style race car designed to balance speed, reliability and efficiency. Every subsystem is designed to Formula Student regulations and validated through simulation, dyno testing and track testing.',
      specs: [
        { label: 'Competition', value: 'SAE SUPRA 2027' },
        { label: '0–100 km/h target', value: 'Under 6 seconds' },
        { label: 'Structure', value: 'Lightweight composite structures' },
        { label: 'Powertrain', value: 'Energy-efficient, with thermal management' },
        { label: 'Data', value: 'Data acquisition and performance analytics' },
        { label: 'Validation', value: 'Simulation, dyno and track testing' },
      ],
    },
  },
  {
    id: 'projects',
    type: 'cards',
    eyebrow: 'R&D',
    title: 'Engineering focus',
    content: [
      { badge: 'Chassis', title: 'Structural optimisation', description: 'Lightweight materials and optimised structures to cut mass without giving up stiffness.' },
      { badge: 'Dynamics', title: 'Suspension & vehicle dynamics', description: 'Suspension geometry and tuning for high-grip cornering.' },
      { badge: 'Powertrain', title: 'Efficiency & thermal management', description: 'Getting more usable power from less energy, and keeping it cool.' },
      { badge: 'Data', title: 'Simulation & validation', description: 'Data-driven design, simulation and on-track validation for every subsystem.' },
    ],
  },
  {
    id: 'achievements',
    eyebrow: 'Competitions',
    title: 'Track record',
    render: () => (
      <div className="legacy__grid">
        {legacy.map((season) => (
          <SeasonCard key={season.year} season={season} />
        ))}
      </div>
    ),
  },
  {
    id: 'team',
    type: 'team',
    eyebrow: 'People',
    title: 'Team leadership',
    content: [
      { name: 'Abhishek S Das', role: 'Team Captain' },
      { name: 'Soorya Narayanan', role: 'Vice Captain' },
      { name: 'Adith Jayaraj K', role: 'Media Head' },
      { name: 'R. Muhammad Nihal', role: 'Sponsorship Lead' },
    ],
  },
  {
    id: 'partner',
    type: 'cards',
    eyebrow: 'Sponsorship',
    title: 'Why partner with Vortex',
    content: [
      { badge: '01', title: 'Talent access', description: 'Direct access to 30 trained engineering students, with internship, recruitment and long-term R&D talent pipelines.' },
      { badge: '02', title: 'Brand visibility', description: 'Logo placement on the race car and team apparel, and presence at national-level motorsport competitions.' },
      { badge: '03', title: 'Digital & media reach', description: 'Build updates, technical content and race highlights across Instagram, LinkedIn and YouTube.' },
      { badge: '04', title: 'Product testing', description: 'Components and software tested under race conditions, with real performance data and feedback.' },
      { badge: '05', title: 'CSR & education', description: 'Supports engineering education and youth development, and is eligible for tax exemption under Section 35(1)(ii).' },
      { badge: 'Tiers', title: 'Partnership packages', description: 'Title, Platinum, Gold, Silver and Technical partner packages, plus custom packages built around your brand.' },
    ],
  },
  {
    id: 'gallery',
    type: 'gallery',
    eyebrow: 'Media',
    title: 'Cars through the years',
    content: [
      { src: '/images/cars/supra-2011.jpg', caption: 'SAE SUPRA 2011' },
      { src: '/images/cars/supra-2012.jpg', caption: 'SAE SUPRA 2012' },
      { src: '/images/cars/supra-2015.jpg', caption: 'SAE SUPRA 2015' },
      { src: '/images/cars/supra-2016.jpg', caption: 'SAE SUPRA 2016' },
      { src: '/images/cars/supra-2017.jpg', caption: 'SAE SUPRA 2017' },
      { src: '/images/cars/formula-hybrid-2019.jpg', caption: 'Formula Hybrid 2019' },
    ],
  },
  {
    id: 'contact',
    eyebrow: 'Contact',
    title: 'Follow the build',
    render: () => (
      <div className="club-contact">
        <a href="mailto:vortexmotorsportsamrita@gmail.com">
          <span>Email</span>
          vortexmotorsportsamrita@gmail.com
        </a>
        <a href="https://www.instagram.com/vortexmotorsports_/" target="_blank" rel="noreferrer">
          <span>Instagram</span>
          @vortexmotorsports_
        </a>
      </div>
    ),
  },
]

export default function VortexMotorsports() {
  return <ClubDetailLayout club={club} sections={SECTIONS} />
}
