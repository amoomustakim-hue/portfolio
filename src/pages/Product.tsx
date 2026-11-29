import { useEffect } from 'react'
import { POSTS } from '../blog/posts'
import { PostRow } from '../components/BlogList'
import { IDENTITY } from '../config/site'
import { workBySlug } from '../content/work'
import { onLink } from '../lib/router'
import { setMeta } from '../lib/seo'
import { Missing } from './Blog'

/** A details page for one development product: what it is, where it stands, what's in it, and where to see it. */
export function Product({ slug }: { slug: string }) {
  const w = workBySlug(slug)
  const d = w?.detail
  useEffect(() => {
    if (w && d) setMeta(`${w.title}, ${IDENTITY.searchName}`, d.intro, `/work/${w.slug}`)
  }, [w, d])
  if (!w || !d) return <Missing />
  const posts = d.blogTag ? POSTS.filter((p) => p.tags.includes(d.blogTag!)) : []
  return (
    <article className="product">
      <a className="back" href="/#development" onClick={onLink}>
        <span aria-hidden>←</span> All work
      </a>
      <header className="product-head">
        <p className="product-status">{w.status}</p>
        <h1 className="post-title">{w.title}</h1>
        <p className="product-line">{w.line}</p>
        {d.links.length ? (
          <div className="product-links">
            {d.links.map((l) => (
              <a key={l.href} className="wcard-btn" href={l.href} target="_blank" rel="noopener">
                {l.label} <span aria-hidden>↗</span>
              </a>
            ))}
          </div>
        ) : null}
      </header>

      <figure className="product-shot">
        <img src={w.image} alt={`${w.title} screenshot`} />
      </figure>

      <div className="product-body">
        <p className="product-intro">{d.intro}</p>
        <dl className="product-facts">
          <div>
            <dt>Stage</dt>
            <dd>{d.stage}</dd>
          </div>
          {d.role ? (
            <div>
              <dt>My role</dt>
              <dd>{d.role}</dd>
            </div>
          ) : null}
          <div>
            <dt>Year</dt>
            <dd>{w.year}</dd>
          </div>
          {w.parts ? (
            <div>
              <dt>Parts</dt>
              <dd>{w.parts.join(', ')}</dd>
            </div>
          ) : null}
        </dl>

        {d.sections.map((s) => (
          <section key={s.title} className="product-sec">
            <h2>{s.title}</h2>
            <ul>
              {s.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </section>
        ))}

        {d.stack?.length ? (
          <section className="product-sec">
            <h2>Built with</h2>
            <ul className="wcard-parts">
              {d.stack.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
        ) : null}

        {posts.length ? (
          <section className="product-sec">
            <h2>On the blog</h2>
            <ul className="post-list">
              {posts.map((p) => (
                <PostRow key={p.slug} p={p} />
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </article>
  )
}
