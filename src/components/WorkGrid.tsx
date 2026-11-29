import type { Work } from '../content/work'
import { onLink } from '../lib/router'
import { Chevron } from './icons'

/**
 * A group of work in the reference's layout: a two-column grid of rounded cards, the real screenshot framed inside, then the
 * title, two lines about it and a pill that opens its details page, or the live site for work without one.
 */
function Card({ w }: { w: Work }) {
  return (
    <article className="wcard">
      {w.slug ? (
        <a className="wcard-shot" href={`/work/${w.slug}`} onClick={onLink} tabIndex={-1} aria-hidden>
          <img src={w.image} alt="" loading="lazy" />
        </a>
      ) : w.href ? (
        <a className="wcard-shot" href={w.href} target="_blank" rel="noopener" tabIndex={-1} aria-hidden>
          <img src={w.image} alt="" loading="lazy" />
        </a>
      ) : (
        <div className="wcard-shot">
          <img src={w.image} alt={`${w.title} screenshot`} loading="lazy" />
        </div>
      )}
      <div className="wcard-body">
        <div className="wcard-head">
          <h3>{w.title}</h3>
          <span className="wcard-status">{w.status}</span>
        </div>
        <p className="wcard-line">{w.line}</p>
        {w.parts ? (
          <ul className="wcard-parts">
            {w.parts.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        ) : null}
        {w.slug ? (
          <a className="wcard-btn" href={`/work/${w.slug}`} onClick={onLink} aria-label={`${w.title} details`}>
            View details <Chevron />
          </a>
        ) : w.href ? (
          <a className="wcard-btn" href={w.href} target="_blank" rel="noopener" aria-label={`View ${w.title}`}>
            View project <Chevron />
          </a>
        ) : null}
      </div>
    </article>
  )
}

export function WorkGrid({ id, title, intro, items }: { id: string; title: string; intro: string; items: Work[] }) {
  return (
    <section className="work" id={id} aria-labelledby={`${id}-title`}>
      <header className="work-head">
        <p className="eyebrow">{intro}</p>
        <h2 id={`${id}-title`}>{title}</h2>
      </header>
      <div className="wgrid">
        {items.map((w) => (
          <Card key={w.title} w={w} />
        ))}
      </div>
    </section>
  )
}
