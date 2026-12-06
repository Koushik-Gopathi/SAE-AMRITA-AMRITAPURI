import './ClubMedia.css'

function DisciplineSilhouette({ discipline }) {
  if (discipline === 'formula') {
    return (
      <svg viewBox="0 0 320 120" fill="none" className="club-media__silhouette" aria-hidden="true">
        <path d="M28 84H292" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="6 6" />
        <path
          d="M36 74L68 62L126 56L158 38H198L236 58L276 62L284 74H244L238 80H84L76 74H36Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M188 38L204 26H226" stroke="var(--red)" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M24 64H52V78H24Z" stroke="var(--red)" strokeWidth="2" />
        <path d="M266 44H292V62H266Z" stroke="var(--red)" strokeWidth="2" />
        <circle cx="94" cy="76" r="18" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="94" cy="76" r="7" stroke="var(--red)" strokeWidth="1.8" />
        <circle cx="236" cy="76" r="20" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="236" cy="76" r="8" stroke="var(--red)" strokeWidth="1.8" />
      </svg>
    )
  }

  if (discipline === 'kart') {
    return (
      <svg viewBox="0 0 320 120" fill="none" className="club-media__silhouette" aria-hidden="true">
        <path d="M36 86H284" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="6 6" />
        <path
          d="M52 72L82 58H132L152 70H202L224 48H256L266 72H52Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M124 58L142 36L164 42" stroke="var(--red)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M196 70L210 38H232" stroke="var(--red)" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="88" cy="76" r="15" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="88" cy="76" r="6" stroke="var(--red)" strokeWidth="1.8" />
        <circle cx="236" cy="76" r="16" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="236" cy="76" r="6.5" stroke="var(--red)" strokeWidth="1.8" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 320 120" fill="none" className="club-media__silhouette" aria-hidden="true">
      <path d="M28 88H292" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" strokeDasharray="6 6" />
      <path
        d="M52 70L76 48L130 28H198L234 50L270 58L264 74H52V70Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M126 30L116 68M172 28V68M196 30L224 68" stroke="var(--red)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="90" cy="74" r="21" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="90" cy="74" r="9" stroke="var(--red)" strokeWidth="1.8" />
      <circle cx="234" cy="74" r="22" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="234" cy="74" r="9.5" stroke="var(--red)" strokeWidth="1.8" />
    </svg>
  )
}

export default function ClubMedia({ club, variant = 'card' }) {
  if (club.coverImage) {
    return (
      <div className={`club-media club-media--${variant}`}>
        <img
          src={club.coverImage}
          alt={club.name}
          className="club-media__img"
          loading={variant === 'hero' ? 'eager' : 'lazy'}
        />
        <span className="club-media__badge">{club.category}</span>
      </div>
    )
  }

  return (
    <div className={`club-media club-media--placeholder club-media--${variant}`}>
      <div className="club-media__grid" aria-hidden="true" />
      <div className="club-media__glow" aria-hidden="true" />

      <div className="club-media__top">
        <span className="club-media__index">{club.index}</span>
        <span className="club-media__badge">{club.category}</span>
      </div>

      <div className="club-media__center">
        <DisciplineSilhouette discipline={club.discipline} />
        <p className="club-media__tag">Photograph Placeholder</p>
        <p className="club-media__name">{club.name}</p>
      </div>
    </div>
  )
}
