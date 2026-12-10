// Side-elevation line drawings, one per discipline, in a shared 320 x 150 frame.
// Every stroke uses pathLength={1} so CSS can draw it with a dash offset.
// Ground line sits at y = 118; wheels touch it.

const P = (props) => <path pathLength={1} {...props} />
const C = (props) => <circle pathLength={1} {...props} />

function Formula() {
  return (
    <>
      {/* body: nose → cockpit → engine cover → diffuser */}
      <P d="M22 96 L62 90 L118 84 L138 70 L162 66 L176 56 L196 56 L214 70 L262 74 L282 86 L284 98 L246 100 L110 100 L56 100 Z" />
      {/* halo / roll hoop and helmet */}
      <P d="M150 68 Q166 46 190 54" />
      <C cx="170" cy="62" r="7" />
      {/* front wing + endplate */}
      <P d="M10 104 L52 104 L52 96 M14 104 L14 98" />
      {/* rear wing */}
      <P d="M262 74 L268 44 L304 42 L304 54 L270 56 M292 54 L288 92" />
      {/* sidepod line */}
      <P d="M128 88 L232 88" />
      {/* wheels with hubs */}
      <C cx="76" cy="100" r="18" />
      <C cx="76" cy="100" r="6" />
      <C cx="244" cy="98" r="20" />
      <C cx="244" cy="98" r="7" />
    </>
  )
}

function Kart() {
  return (
    <>
      {/* chassis rails and floor tray */}
      <P d="M28 100 L60 92 L126 92 L150 100 L222 100 L246 92 L290 92" />
      {/* front bumper / nose fairing */}
      <P d="M28 100 L22 92 L50 86 L92 86" />
      {/* seat */}
      <P d="M176 100 L168 66 L178 60 L196 62 L202 98" />
      {/* steering column + wheel */}
      <P d="M112 92 L136 66" />
      <P d="M128 60 L146 72" />
      {/* engine block + rear bumper */}
      <P d="M214 98 L216 76 L244 76 L246 92 M286 92 L296 82 L300 100" />
      {/* driver helmet */}
      <C cx="184" cy="46" r="10" />
      {/* wheels */}
      <C cx="72" cy="104" r="14" />
      <C cx="72" cy="104" r="4" />
      <C cx="262" cy="103" r="15" />
      <C cx="262" cy="103" r="5" />
    </>
  )
}

function Offroad() {
  return (
    <>
      {/* roll cage: main hoop, roof, front hoop, braces */}
      <P d="M112 84 L132 30 L198 28 L222 82" />
      <P d="M132 30 L104 58 L76 82" />
      <P d="M198 28 L178 82 M132 30 L150 82" />
      {/* floor + skid plate */}
      <P d="M62 86 L242 86 L262 76" />
      {/* engine bay */}
      <P d="M222 82 L262 76 L270 60 L232 56" />
      {/* suspension arms */}
      <P d="M76 82 L68 100 M92 86 L74 100" />
      <P d="M236 86 L252 100 M250 80 L258 98" />
      {/* driver helmet */}
      <C cx="160" cy="52" r="10" />
      {/* tall wheels */}
      <C cx="70" cy="96" r="22" />
      <C cx="70" cy="96" r="8" />
      <C cx="254" cy="96" r="22" />
      <C cx="254" cy="96" r="8" />
    </>
  )
}

const DRAWINGS = { formula: Formula, kart: Kart, offroad: Offroad }

// Wheel centres per discipline, for the wheelbase dimension line.
export const AXLES = {
  formula: [76, 244],
  kart: [72, 262],
  offroad: [70, 254],
}

export function Drawing({ discipline }) {
  const Body = DRAWINGS[discipline] || Formula
  return <Body />
}
