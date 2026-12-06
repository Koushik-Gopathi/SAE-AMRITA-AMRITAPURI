import '../sections/home.css'

// One season of the formula programme: car photo (or a big ghost year), event, result.
export default function SeasonCard({ season }) {
  return (
    <article className={`season ${season.upcoming ? 'season--upcoming' : ''}`}>
      <div className="season__media">
        {season.image ? (
          <img src={season.image} alt={`${season.event} ${season.year}${season.car ? ` — ${season.car}` : ''}`} loading="lazy" />
        ) : (
          <span className="season__ghost" aria-hidden="true">
            {season.year}
          </span>
        )}
        <span className="season__year">{season.year}</span>
      </div>
      <div className="season__body">
        <p className="season__event">
          {season.event}
          {season.car && <span> · {season.car}</span>}
        </p>
        <h3>{season.result}</h3>
        <p className="season__detail">{season.detail}</p>
      </div>
    </article>
  )
}
