
import './ClubMedia.css'

// Faint outline of the club's vehicle type, used behind the wordmark when a club has no logo yet.
function DisciplineSilhouette({ discipline }) {
  if (discipline === 'formula') {
    return (
      <svg viewBox="0 0 320 120" fill="none" className="club-media__silhouette" aria-hidden="true">
        <path d="M36 74L68 62L126 56L158 38H198L236 58L276 62L284 74H244L238 80H84L76 74H36Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="94" cy="76" r="18" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="236" cy="76" r="20" stroke="currentColor" strokeWidth="2.2" />
      </svg>
    )
  }

  if (discipline === 'kart') {
    return (
      <svg viewBox="0 0 320 120" fill="none" className="club-media__silhouette" aria-hidden="true">
        <path d="M52 72L82 58H132L152 70H202L224 48H256L266 72H52Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="88" cy="76" r="15" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="236" cy="76" r="16" stroke="currentColor" strokeWidth="2.2" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 320 120" fill="none" className="club-media__silhouette" aria-hidden="true">
      <path d="M52 70L76 48L130 28H198L234 50L270 58L264 74H52V70Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M126 30L116 68M172 28V68M196 30L224 68" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="90" cy="74" r="21" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="234" cy="74" r="22" stroke="currentColor" strokeWidth="2.4" />
    </svg>
  )
}

// Dark branded panel: optional vehicle photo underneath, club logo (or wordmark) on top.
export default function ClubMedia({ club, variant = 'card' }) {
  const eager = variant === 'hero'

  return (
    <div className={`club-media club-media--${variant}`}>
      {club.photo && (
        <img
          src={club.photo}
          alt=""
          className="club-media__photo"
          style={club.photoPosition ? { objectPosition: club.photoPosition } : undefined}
          loading={eager ? 'eager' : 'lazy'}
        />
      )}

      <div className="club-media__shade" aria-hidden="true" />

      {variant !== 'card' && <span className="club-media__badge">{club.category}</span>}

      <div className="club-media__center">
        {club.logo ? (
          <img
            src={club.logo}
            alt={`${club.name} logo`}
            className={`club-media__logo club-media__logo--${club.logoShape} ${
              club.id === 'cross-crew' ? 'club-media__logo--offroad' : ''
            }`}
            loading={eager ? 'eager' : 'lazy'}
          />
        ) : (
          <div className="club-media__wordmark">
            <DisciplineSilhouette discipline={club.discipline} />
            <span>{club.name}</span>
          </div>
        )}
      </div>
    </div>
  )
}
