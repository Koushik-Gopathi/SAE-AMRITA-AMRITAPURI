
export default function TopDownCar() {
  return (
    <g className="top-car">

      <defs>
        <linearGradient id="f1-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff7770"/>
          <stop offset="22%" stopColor="#fa2823"/>
          <stop offset="55%" stopColor="#d60000"/>
          <stop offset="100%" stopColor="#680000"/>
        </linearGradient>

        <linearGradient id="f1-carbon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#55555d"/>
          <stop offset="45%" stopColor="#202027"/>
          <stop offset="100%" stopColor="#08080b"/>
        </linearGradient>

        <linearGradient id="f1-tyre" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#050505"/>
          <stop offset="45%" stopColor="#29292d"/>
          <stop offset="100%" stopColor="#050505"/>
        </linearGradient>

        <linearGradient id="f1-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9acbdc"/>
          <stop offset="40%" stopColor="#263f52"/>
          <stop offset="100%" stopColor="#05080d"/>
        </linearGradient>

        <linearGradient id="f1-wing" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dedee2"/>
          <stop offset="50%" stopColor="#66666d"/>
          <stop offset="100%" stopColor="#17171c"/>
        </linearGradient>
      </defs>

      {/* =================================
          REAR WING AND DIFFUSER
      ================================= */}

      <path
        d="M-91 -37 L-99 -34 L-99 34 L-91 37
           L-86 29 L-86 -29 Z"
        fill="url(#f1-wing)"
        stroke="#a6a6ad"
        strokeWidth="1.5"
      />

      <path d="M-96 -29 L-86 -29 M-96 29 L-86 29"
        stroke="#ed1010" strokeWidth="3"/>

      <path d="M-91 -20 L-84 -20 L-84 20 L-91 20"
        fill="none" stroke="#25252b" strokeWidth="2"/>

      {/* Diffuser */}
      <path
        d="M-82 -24 L-68 -20 L-68 20 L-82 24 Z"
        fill="#111116"
        stroke="#44444b"
        strokeWidth="1"
      />

      <path d="M-80 -17 L-70 -17 M-80 -9 L-70 -9
               M-80 9 L-70 9 M-80 17 L-70 17"
        stroke="#777" strokeWidth="1"/>

      {/* Rear rain light */}
      <rect x="-98" y="-3" width="4" height="6"
        rx="1" fill="#ff1818"/>

      {/* =================================
          TYRES
      ================================= */}

      {/* Rear tyres */}
      <g>
        <rect x="-48" y="-47" width="37" height="20"
          rx="7" fill="url(#f1-tyre)"
          stroke="#414147" strokeWidth="1"/>

        <rect x="-48" y="27" width="37" height="20"
          rx="7" fill="url(#f1-tyre)"
          stroke="#414147" strokeWidth="1"/>

        {/* Rear tyre sidewall */}
        <path d="M-44 -44 L-16 -44 M-44 -30 L-16 -30
                 M-44 30 L-16 30 M-44 44 L-16 44"
          stroke="#77777d" strokeWidth="1" opacity=".55"/>

        {/* Rear wheel rims */}
        <rect x="-41" y="-41" width="24" height="8"
          rx="3" fill="#9a9aa0"/>

        <rect x="-41" y="33" width="24" height="8"
          rx="3" fill="#9a9aa0"/>

        <path d="M-38 -37 L-20 -37 M-38 37 L-20 37"
          stroke="#24242a" strokeWidth="2"/>
      </g>

      {/* Front tyres */}
      <g>
        <rect x="43" y="-45" width="34" height="19"
          rx="7" fill="url(#f1-tyre)"
          stroke="#414147" strokeWidth="1"/>

        <rect x="43" y="26" width="34" height="19"
          rx="7" fill="url(#f1-tyre)"
          stroke="#414147" strokeWidth="1"/>

        <path d="M47 -42 L73 -42 M47 -29 L73 -29
                 M47 29 L73 29 M47 42 L73 42"
          stroke="#77777d" strokeWidth="1" opacity=".55"/>

        <rect x="49" y="-39" width="21" height="7"
          rx="3" fill="#a1a1a6"/>

        <rect x="49" y="32" width="21" height="7"
          rx="3" fill="#a1a1a6"/>
      </g>

      {/* =================================
          SUSPENSION ARMS
      ================================= */}

      <g fill="none" stroke="#bfc0c7" strokeWidth="2">
        <path d="M-64 -22 L-45 -35 L-15 -21"/>
        <path d="M-64 22 L-45 35 L-15 21"/>

        <path d="M31 -20 L49 -35 L65 -26"/>
        <path d="M31 20 L49 35 L65 26"/>

        <path d="M-41 -22 L-31 -12 L-20 -12"/>
        <path d="M-41 22 L-31 12 L-20 12"/>

        <path d="M32 -12 L48 -22 L62 -25"/>
        <path d="M32 12 L48 22 L62 25"/>
      </g>

      {/* =================================
          FLOOR AND CHASSIS
      ================================= */}

      <path
        d="M-72 -19
           L-57 -25
           L-32 -26
           L-5 -22
           L22 -19
           L49 -12
           L67 -7
           L78 -3
           L82 0
           L78 3
           L67 7
           L49 12
           L22 19
           L-5 22
           L-32 26
           L-57 25
           L-72 19 Z"
        fill="url(#f1-carbon)"
        stroke="#37373d"
        strokeWidth="1"
      />

      {/* =================================
          SIDE PODS
      ================================= */}

      <path
        d="M-49 -21
           Q-30 -31 -10 -27
           L18 -20
           L32 -13
           L20 -9
           L-5 -12
           L-35 -13
           L-49 -15 Z"
        fill="url(#f1-body)"
        stroke="#9d0000"
        strokeWidth="1"
      />

      <path
        d="M-49 21
           Q-30 31 -10 27
           L18 20
           L32 13
           L20 9
           L-5 12
           L-35 13
           L-49 15 Z"
        fill="url(#f1-body)"
        stroke="#9d0000"
        strokeWidth="1"
      />

      {/* Sidepod air intakes */}
      <path d="M-36 -20 Q-21 -24 -9 -21 L-3 -16 L-32 -16 Z"
        fill="#09090d" stroke="#68686f" strokeWidth=".8"/>

      <path d="M-36 20 Q-21 24 -9 21 L-3 16 L-32 16 Z"
        fill="#09090d" stroke="#68686f" strokeWidth=".8"/>

      {/* Sidepod highlights */}
      <path d="M-41 -14 Q-15 -20 16 -12"
        fill="none" stroke="#ff9a94" strokeWidth="1.5"/>

      <path d="M-41 14 Q-15 20 16 12"
        fill="none" stroke="#ff9a94" strokeWidth="1.5"/>

      {/* =================================
          MAIN BODY
      ================================= */}

      <path
        d="M-69 -13
           L-55 -19
           L-35 -20
           L-14 -17
           L6 -13
           L27 -9
           L48 -6
           L70 -3
           L86 0
           L70 3
           L48 6
           L27 9
           L6 13
           L-14 17
           L-35 20
           L-55 19
           L-69 13 Z"
        fill="url(#f1-body)"
        stroke="#ff6962"
        strokeWidth="1"
      />

      {/* Nose highlight */}
      <path d="M-7 -12 Q34 -8 80 -2"
        fill="none" stroke="#ffb5b0" strokeWidth="1.5"/>

      <path d="M-7 12 Q34 8 80 2"
        fill="none" stroke="#940000" strokeWidth="1.5"/>

      {/* Engine cover */}
      <path
        d="M-54 -12
           Q-37 -18 -18 -14
           L-7 -8
           L-7 8
           L-18 14
           Q-37 18 -54 12 Z"
        fill="#15151b"
        stroke="#55555e"
        strokeWidth="1"
      />

      {/* Engine cover details */}
      <path d="M-45 -12 L-28 -14 L-15 -9"
        fill="none" stroke="#777" strokeWidth="1"/>

      <path d="M-45 12 L-28 14 L-15 9"
        fill="none" stroke="#777" strokeWidth="1"/>

      {/* Air intake */}
      <path d="M-48 -5 L-34 -5 L-30 0 L-34 5 L-48 5 Z"
        fill="#050508" stroke="#888" strokeWidth=".7"/>

      {/* =================================
          COCKPIT
      ================================= */}

      <path
        d="M-15 -10
           Q-8 -15 4 -13
           L19 -8
           Q26 0 19 8
           L4 13
           Q-8 15 -15 10
           Q-20 0 -15 -10 Z"
        fill="#080a10"
        stroke="#b6b7bd"
        strokeWidth="1.5"
      />

      {/* Driver helmet */}
      <ellipse cx="2" cy="0" rx="9" ry="9"
        fill="#e9e9eb"/>

      <path
        d="M0 -8 Q13 -7 12 0 Q13 7 0 8
           L-3 4 L-3 -4 Z"
        fill="url(#f1-body)"
      />

      <path d="M5 -5 L11 -3 L11 3 L5 5 Z"
        fill="url(#f1-glass)"/>

      <path d="M-2 -5 L5 -6"
        stroke="#fff" strokeWidth="1.2"/>

      {/* Halo protection */}
      <path
        d="M-17 -13
           Q-25 0 -17 13
           M-17 -13 L16 -10
           M-17 13 L16 10
           M16 -10 Q25 0 16 10"
        fill="none"
        stroke="#d5d5da"
        strokeWidth="2.5"
      />

      <path d="M-17 -13 L-17 13"
        stroke="#f5f5f5" strokeWidth="2.5"/>

      {/* =================================
          FRONT NOSE
      ================================= */}

      <path
        d="M22 -7
           L48 -6
           L70 -3
           L85 -1
           L90 0
           L85 1
           L70 3
           L48 6
           L22 7 Z"
        fill="url(#f1-body)"
        stroke="#ff8c85"
        strokeWidth=".6"
      />

      <path d="M33 0 L84 0"
        stroke="#ffb5b0" strokeWidth=".8"/>

      {/* =================================
          FRONT WING
      ================================= */}

      <path
        d="M80 -32
           L88 -34
           L94 -31
           L88 -21
           L82 -13
           L86 -5
           L86 5
           L82 13
           L88 21
           L94 31
           L88 34
           L80 32
           L76 23
           L80 13
           L78 0
           L80 -13
           L76 -23 Z"
        fill="url(#f1-wing)"
        stroke="#bdbdc4"
        strokeWidth="1"
      />

      {/* Front wing elements */}
      <path d="M81 -29 L92 -30 M80 -24 L89 -24
               M81 29 L92 30 M80 24 L89 24"
        stroke="#ed1010" strokeWidth="2.5"/>

      <path d="M81 -13 L88 -10 M81 13 L88 10"
        stroke="#333" strokeWidth="2"/>

      {/* Front wing endplates */}
      <path d="M88 -34 L94 -31 L94 31 L88 34"
        fill="none" stroke="#ed1010" strokeWidth="2"/>

      {/* =================================
          FINAL RACING DETAILS
      ================================= */}

      {/* Brake duct details */}
      <g fill="#09090d" stroke="#777" strokeWidth=".7">
        <ellipse cx="-31" cy="-37" rx="6" ry="2"/>
        <ellipse cx="-31" cy="37" rx="6" ry="2"/>
        <ellipse cx="58" cy="-35" rx="5" ry="2"/>
        <ellipse cx="58" cy="35" rx="5" ry="2"/>
      </g>

      {/* Aerodynamic fins */}
      <path d="M-62 -20 L-51 -25 L-43 -23 L-55 -17 Z"
        fill="#17171c" stroke="#555" strokeWidth=".7"/>

      <path d="M-62 20 L-51 25 L-43 23 L-55 17 Z"
        fill="#17171c" stroke="#555" strokeWidth=".7"/>

      {/* Red accents */}
      <path d="M-71 -10 L-62 -8 M-71 10 L-62 8"
        stroke="#fff" strokeWidth="1.5"/>

      {/* Tail light */}
      <rect x="-96" y="-2" width="3" height="4"
        fill="#ff2020"/>

    </g>
  )
}
