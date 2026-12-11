import ClubDetailLayout from '../../components/ClubDetail/ClubDetailLayout.jsx'
import VortexSpiral from '../../components/VortexSpiral/VortexSpiral.jsx'
import { getClubById } from '../../data/clubs.js'

const club = getClubById('vortex-motorsports')

/**
 * Vortex Motorsports content, from the Vortex Amrita Racing sponsorship proposal (2027).
 * Section `type`s are rendered by ClubDetailLayout; `render` overrides that for custom blocks.
 */
const SECTIONS = [
  {
    id: 'overview',
    motion: 'highlight',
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
    motion: 'split',
    type: 'richText',
    eyebrow: 'Who we are',
    title: 'Thirty engineers, six disciplines',
    content: {
      paragraphs: [
        'Vortex is a 30-member interdisciplinary team of students from mechanical, automotive, electrical, electronics, computer science and management backgrounds. Every member contributes directly to design, fabrication, testing, validation and race operations. Every phase of development, from concept and simulation to fabrication, testing and on-track validation, is carried out entirely by the team.',
        'The team grew out of SAE Amrita, the SAEINDIA student chapter at Amritapuri, and its journey includes SAE SUPRA, IIT Kharagpur Kshitij and Formula Hybrid. Beyond racing, Vortex is a platform for applied engineering, hands-on innovation and professional growth, preparing its members for the automotive and mobility industries.',
      ],
      // Photos open beside the text (split reveal); each group brings its paragraph forward.
      panels: [
        {
          paragraphs: [
            'Vortex is a 30-member interdisciplinary team of students from mechanical, automotive, electrical, electronics, computer science and management backgrounds. Every member contributes directly to design, fabrication, testing, validation and race operations. Every phase of development, from concept and simulation to fabrication, testing and on-track validation, is carried out entirely by the team.',
          ],
          photos: [
            { src: '/images/team-amritapuri.jpg', alt: 'The formula team with their car at the Amritapuri campus' },
            { src: '/images/cars/supra-2017.jpg', alt: 'The 2017 SAE SUPRA car' },
          ],
        },
        {
          paragraphs: [
            'The team grew out of SAE Amrita, the SAEINDIA student chapter at Amritapuri, and its journey includes SAE SUPRA, IIT Kharagpur Kshitij and Formula Hybrid. Beyond racing, Vortex is a platform for applied engineering, hands-on innovation and professional growth, preparing its members for the automotive and mobility industries.',
          ],
          photos: [
            { src: '/images/cars/formula-hybrid-2019.jpg', alt: 'The 2019 Formula Hybrid car' },
            { src: '/images/cars/supra-2015.jpg', alt: 'The 2015 SAE SUPRA car' },
          ],
        },
      ],
    },
  },
  {
    id: 'vision',
    motion: 'stack',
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
    motion: 'showcase',
    type: 'specs',
    eyebrow: 'Engineering',
    title: 'The 2027 car',
    content: {
      name: 'Built for the track: SAE SUPRA 2027',
      // Showcase stage: the 2027 car is still being built, so the photo is the 2019 car and says so.
      // The cars the 2027 car builds on, one per spec as the stage plays.
      photos: [
        { src: '/images/cars/supra-2011.jpg', alt: 'The 2011 SAE SUPRA car', caption: 'SAE SUPRA 2011' },
        { src: '/images/cars/supra-2012.jpg', alt: 'The 2012 SAE SUPRA car', caption: 'SAE SUPRA 2012' },
        { src: '/images/cars/supra-2015.jpg', alt: 'The 2015 SAE SUPRA car', caption: 'SAE SUPRA 2015' },
        { src: '/images/cars/supra-2016.jpg', alt: 'The 2016 SAE SUPRA car', caption: 'SAE SUPRA 2016' },
        { src: '/images/cars/supra-2017.jpg', alt: 'The 2017 SAE SUPRA car', caption: 'SAE SUPRA 2017' },
        { src: '/images/cars/formula-hybrid-2019.jpg', alt: 'The 2019 Formula Hybrid car', caption: 'Formula Hybrid 2019' },
      ],
      photoCaption: 'Pictured: earlier Vortex cars. The 2027 car is in development.',
      stat: { label: '0–100 km/h target', prefix: '< ', value: 6, unit: ' s' },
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
    motion: 'track',
    type: 'cards',
    eyebrow: 'R&D',
    title: 'Engineering focus',
    content: [
      { badge: 'Chassis', title: 'Structural optimisation', description: 'Lightweight materials and optimised structures to cut mass without giving up stiffness.', image: '/images/cars/supra-2016.jpg', imageAlt: 'The 2016 SAE SUPRA car' },
      { badge: 'Dynamics', title: 'Suspension & vehicle dynamics', description: 'Suspension geometry and tuning for high-grip cornering.', image: '/images/cars/supra-2012.jpg', imageAlt: 'The 2012 SAE SUPRA car' },
      { badge: 'Powertrain', title: 'Efficiency & thermal management', description: 'Getting more usable power from less energy, and keeping it cool.', image: '/images/cars/formula-hybrid-2019.jpg', imageAlt: 'The 2019 Formula Hybrid car' },
      { badge: 'Data', title: 'Simulation & validation', description: 'Data-driven design, simulation and on-track validation for every subsystem.', image: '/images/cars/supra-2011.jpg', imageAlt: 'The 2011 SAE SUPRA car' },
    ],
  },
  {
    id: 'achievements',
    motion: 'raceline',
    eyebrow: 'Competitions',
    title: 'Track record',
    render: () => (
      <div className="vortex-legacy">
        <article className="vortex-legacy__year">
          <h3>2016 – A Milestone in Our Racing Legacy</h3>

          <h4>SAE SUPRA -</h4>
          <p>
            A dedicated 30-member team represented Amrita Vishwa Vidyapeetham at SAE SUPRA 2016, competing against 89 teams from across India. The team secured an impressive All India Rank (AIR) 40, showcasing its engineering capabilities, teamwork, and technical excellence.
          </p>

          <h4>FORMULA HYBRID London -</h4>
          <p>
            The team also earned the Second Runner-Up position in the "Hybrid-in-Progress" category, demonstrating its technical capabilities, innovation, and commitment to advancing automotive engineering.
          </p>

          <p>
            This achievement laid a strong foundation for our continued involvement in student motorsports and competitive vehicle engineering.
          </p>
        </article>

        <article className="vortex-legacy__year">
          <h3>2017 – A Milestone in Our Racing Legacy</h3>

          <h4>SAE SUPRA 2017</h4>
          <p>
            A dedicated 30-member team represented Amrita Vishwa Vidyapeetham at SAE SUPRA 2017, competing against 112 teams from across India and securing an impressive All India Rank (AIR) 44.
          </p>

          <p>
            The team powered its vehicle with the KTM Duke 390 engine, pushing its performance to the limits through meticulous engineering, vehicle development, and rigorous testing. This achievement reflected the team's technical capabilities, teamwork, and growing presence in the student motorsports arena.
          </p>

          <h4>FORMULA HYBRID – LONDON</h4>
          <p>
            The team received the prestigious "Gracious Professionalism" Award, presented by automotive giant Fiat Chrysler Automobiles (FCA), in recognition of its professional conduct, engineering approach, and sportsmanship.
          </p>

          <p>
            These achievements marked another significant chapter in the team's racing legacy, strengthening its commitment to innovation, engineering excellence, and international motorsports competitions.
          </p>
        </article>

        <article className="vortex-legacy__year">
          <h3>2018 – A Milestone in Our Racing Legacy</h3>

          <h4>FORMULA HYBRID – LONDON</h4>
          <p>
            The team proudly represented Amrita Vishwa Vidyapeetham on the international stage at Formula Hybrid, London, competing against leading university teams in the Electric Vehicle category.
          </p>

          <p>
            Securing an impressive 8th Overall Position among 12 participating teams, the team demonstrated its engineering capabilities, innovation, and determination in the field of electric vehicle technology.
          </p>

          <p>The achievement was particularly significant as the team was:</p>
          <ul>
            <li>The only team from India competing in the Electric Vehicle category.</li>
            <li>One of only four Indian teams participating in the competition.</li>
            <li>The sole team representing Kerala at the event.</li>
          </ul>
        </article>

        <article className="vortex-legacy__year">
          <h3>2019 – Another Milestone in Our Racing Legacy</h3>

          <h4>FORMULA HYBRID – LONDON</h4>
          <p>
            The team once again proudly represented <strong>Amrita Vishwa Vidyapeetham on the international stage at Formula Hybrid, London</strong>, competing against leading university teams in the Electric Vehicle category.
          </p>

          <p>
            Demonstrating consistent engineering excellence and competitive performance, the team secured an impressive 5th Overall Position among 12 participating teams in the Electric Vehicle category.
          </p>

          <p>The achievement was particularly noteworthy as the team stood out as:</p>
          <ul>
            <li>5th Overall in the Electric Vehicle Category, competing against 12 international teams.</li>
            <li>One of only 3 teams representing India at the competition.</li>
            <li>The  sole team representing Kerala, bringing international recognition to the state's student motorsports community.</li>
          </ul>

          <p>
            This accomplishment further strengthened the team's international presence and highlighted its continued dedication to electric vehicle innovation, advanced engineering, and competitive motorsports.
          </p>

          <p>
            From representing India to securing a place among the top international contenders, 2019 marked another proud chapter in our racing journey.
          </p>
        </article>
      </div>
    ),
  },
  {
    id: 'team',
    motion: 'wave',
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
    motion: 'assemble',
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
    eyebrow: 'Media',
    title: 'Cars through the years',
    // 3D spiral of the cars, from the varshith_branch PR (the loader change there is left out).
    render: () => <VortexSpiral />,
  },
  {
    id: 'contact',
    motion: 'zoom',
    zoomPhotos: [
      '/images/cars/supra-2011.jpg',
      '/images/cars/supra-2016.jpg',
      '/images/cars/supra-2012.jpg',
      '/images/cars/formula-hybrid-2019.jpg',
      '/images/cars/supra-2015.jpg',
      '/images/cars/supra-2017.jpg',
    ],
    zoomBackdrop: { src: '/images/team-amritapuri.jpg', alt: 'The Vortex team with their car at Amritapuri' },
    zoomLead: 'Fifteen years of student-built race cars, and the 2027 car is next. Follow the build, or talk to us about partnering.',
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
  return <ClubDetailLayout club={club} sections={SECTIONS} motion />
}