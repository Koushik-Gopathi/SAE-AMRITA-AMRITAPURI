import { useRef } from 'react'
import '../sections/home.css'

// One season: photo (or a big ghost year), event and year.
// On the home page that is all it shows. On the club pages (`details`) the card
// is a button, and clicking it opens a panel with the car, result and notes.
export default function SeasonCard({ season, details = false }) {
  const dialogRef = useRef(null)
  const label = `${season.event} ${season.year}`

  const media = (
    <div className="season__media">
      {season.image ? (
        <img src={season.image} alt={`${label}${season.car ? ` — ${season.car}` : ''}`} loading="lazy" />
      ) : (
        <span className="season__ghost" aria-hidden="true">
          {season.year}
        </span>
      )}
      <span className="season__year">{season.year}</span>
    </div>
  )

  const body = (
    <div className="season__body">
      <h3 className="season__title">{season.event}</h3>
      {details && <span className="season__more">View details</span>}
    </div>
  )

  if (!details) {
    return (
      <article className={`season ${season.upcoming ? 'season--upcoming' : ''}`}>
        {media}
        {body}
      </article>
    )
  }

  const open = () => dialogRef.current?.showModal()
  const close = () => dialogRef.current?.close()

  return (
    <article className={`season season--clickable ${season.upcoming ? 'season--upcoming' : ''}`}>
      <button type="button" className="season__open" onClick={open} aria-haspopup="dialog" aria-label={`${label}: view details`}>
        {media}
        {body}
      </button>

      <dialog
        ref={dialogRef}
        className="season-dialog"
        aria-label={label}
        // A click on the dimmed backdrop lands on the <dialog> itself.
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div className="season-dialog__panel">
          <button type="button" className="season-dialog__close" onClick={close} aria-label="Close">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>

          {season.image && <img className="season-dialog__img" src={season.image} alt="" />}

          <div className="season-dialog__body">
            <p className="season-dialog__meta">
              <span>{season.year}</span>
              {season.event}
            </p>
            {season.car && <p className="season-dialog__car">Car · {season.car}</p>}
            <h3>{season.result}</h3>
            {season.detail && <p className="season-dialog__detail">{season.detail}</p>}
          </div>
        </div>
      </dialog>
    </article>
  )
}
