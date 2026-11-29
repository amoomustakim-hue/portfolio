import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { marked } from 'marked'
import { EXPERIENCE, HACKATHONS, IDENTITY, SEO } from './src/config/site'
import { DESIGN, DETAIL_PAGES, DEVELOPMENT } from './src/content/work'

const ORIGIN = (process.env.VITE_SITE_URL ?? 'https://www.mustakheem.site').replace(/\/$/, '')
/** Google Search Console's HTML-tag verification code (only the content value). Set it in Vercel's environment variables. */
const GOOGLE_VERIFICATION = (process.env.GOOGLE_SITE_VERIFICATION ?? '').trim()

/** Writes sitemap.xml at build time from the posts folder, so a new post is listed without anyone editing a file. */
function sitemap(): Plugin {
  return {
    name: 'sitemap',
    generateBundle() {
      const dir = new URL('./src/blog/posts/', import.meta.url)
      const posts = readdirSync(dir)
        .filter((f) => f.endsWith('.md'))
        .map((f) => {
          const date = /^date:\s*(\S+)/m.exec(readFileSync(new URL(f, dir), 'utf8'))?.[1] ?? f.slice(0, 10)
          return { loc: `/blog/${f.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '')}`, date }
        })
      // The home, About and Blog pages change with every build (layout, work, post list), so they carry the build date.
      const built = new Date().toISOString().slice(0, 10)
      const urls = [
        { loc: '/', date: built, priority: '1.0' },
        { loc: '/about', date: built, priority: '0.8' },
        { loc: '/blog', date: built, priority: '0.8' },
        ...DETAIL_PAGES().map((w) => ({ loc: `/work/${w.slug}`, date: built, priority: '0.7' })),
        ...posts.map((p) => ({ ...p, priority: '0.6' })),
      ]
      const body = urls.map((u) => `  <url><loc>${ORIGIN}${u.loc}</loc><lastmod>${u.date}</lastmod><priority>${u.priority}</priority></url>`).join('\n')
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n` })
    },
  }
}

/** An RSS feed of every post, so readers and search engines find new posts without visiting the site. */
function rss(): Plugin {
  return {
    name: 'rss',
    generateBundle() {
      const posts = readPosts()
      const rfc = (d: string) => new Date(`${d}T12:00:00Z`).toUTCString()
      const items = posts
        .map(
          (p) =>
            `    <item>\n      <title>${esc(p.title)}</title>\n      <link>${ORIGIN}/blog/${p.slug}</link>\n      <guid isPermaLink="true">${ORIGIN}/blog/${p.slug}</guid>\n      <pubDate>${rfc(p.date)}</pubDate>\n      <description>${esc(p.summary)}</description>\n${p.tags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean)
              .map((t) => `      <category>${esc(t)}</category>\n`)
              .join('')}    </item>`,
        )
        .join('\n')
      const source = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n  <channel>\n    <title>${esc(`Blog, ${IDENTITY.searchName}`)}</title>\n    <link>${ORIGIN}/blog</link>\n    <atom:link href="${ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />\n    <description>What ${esc(IDENTITY.searchName)} built and shipped, written up from what he pushed each week.</description>\n    <language>en</language>\n${posts[0] ? `    <lastBuildDate>${rfc(posts[0].date)}</lastBuildDate>\n` : ''}${items}\n  </channel>\n</rss>\n`
      this.emitFile({ type: 'asset', fileName: 'rss.xml', source })
    },
  }
}

type Post = { slug: string; title: string; date: string; summary: string; tags: string; html: string }
function readPosts(): Post[] {
  const dir = new URL('./src/blog/posts/', import.meta.url)
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const raw = readFileSync(new URL(f, dir), 'utf8')
      const m = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/)
      const head: Record<string, string> = {}
      for (const line of (m?.[1] ?? '').split('\n')) {
        const i = line.indexOf(':')
        if (i > 0) head[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '')
      }
      return {
        slug: f.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, ''),
        title: head.title ?? '',
        date: head.date ?? f.slice(0, 10),
        summary: head.summary ?? '',
        tags: head.tags ?? '',
        html: marked.parse((m?.[2] ?? '').trim(), { async: false }) as string,
      }
    })
    .filter((p) => p.title)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Search engines and link previews (WhatsApp, X, LinkedIn) read the HTML before any JavaScript runs. This writes a real HTML
 * file for every page (/about, /blog, each post) with that page's own title, description, canonical URL and preview tags, and
 * the page's words inside #root, so crawlers see the content straight away. The app replaces it as soon as it loads.
 */
function prerender(): Plugin {
  let outDir = 'dist'
  return {
    name: 'prerender',
    apply: 'build',
    configResolved(c) {
      outDir = c.build.outDir
    },
    closeBundle() {
      const shell = readFileSync(join(outDir, 'index.html'), 'utf8')
      const posts = readPosts()
      const work = [...DEVELOPMENT, ...DESIGN]
      // On every page: the feed, and Search Console verification when it is set.
      const common =
        `<link rel="alternate" type="application/rss+xml" title="Blog, ${esc(IDENTITY.searchName)}" href="${ORIGIN}/rss.xml" />` +
        (GOOGLE_VERIFICATION ? `<meta name="google-site-verification" content="${esc(GOOGLE_VERIFICATION)}" />` : '')
      const page = (path: string, title: string, description: string, body: string, extra = '', type = 'website') => {
        const url = `${ORIGIN}${path}`
        let html = shell
          .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
          .replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(description)}"`)
          .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`)
          .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`)
          .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(title)}"`)
          .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(description)}"`)
          .replace(/(<meta name="twitter:title" content=")[^"]*"/, `$1${esc(title)}"`)
          .replace(/(<meta name="twitter:description" content=")[^"]*"/, `$1${esc(description)}"`)
          .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
          .replace('</head>', `${common}${extra}</head>`)
        if (type !== 'profile') html = html.replace(/(<meta property="og:type" content=")[^"]*"/, `$1${type}"`)
        const file = path === '/' ? join(outDir, 'index.html') : join(outDir, path, 'index.html')
        mkdirSync(join(file, '..'), { recursive: true })
        writeFileSync(file, html)
      }

      const workList = `<ul>${work
        .map((w) => `<li>${w.slug ? `<a href="/work/${w.slug}">${esc(w.title)}</a>` : w.href ? `<a href="${w.href}">${esc(w.title)}</a>` : esc(w.title)}: ${esc(w.line)} (${esc(w.status)})</li>`)
        .join('')}</ul>`
      const jobs = `<ul>${EXPERIENCE.map((e) => `<li>${esc(e.role)} at ${esc(e.org)}</li>`).join('')}</ul>`
      const wins = `<ul>${HACKATHONS.list.map((h) => `<li>${esc(h.place)}, ${esc(h.name)}</li>`).join('')}</ul>`
      const postList = `<ul>${posts.map((p) => `<li><a href="/blog/${p.slug}">${esc(p.title)}</a> (${p.date}): ${esc(p.summary)}</li>`).join('')}</ul>`

      page(
        '/',
        SEO.title,
        SEO.description,
        `<main><h1>Hello. I'm ${IDENTITY.searchName}, a software engineer in Lagos.</h1><p>${esc(SEO.description)}</p><h2>Work</h2>${workList}<h2>Experience</h2>${jobs}<h2>Hackathons</h2>${wins}<h2>Blog</h2>${postList}<p><a href="/about">About me</a> · <a href="/blog">Blog</a></p></main>`,
        '',
        'profile',
      )
      const aboutDesc = `${IDENTITY.fullName} (${IDENTITY.alias}) is a software engineer in Lagos: CEO of KIMTECH Technologies and Lead Software Engineer at SheDrives NG and Cravvingss.`
      page(
        '/about',
        `About ${IDENTITY.searchName}`,
        aboutDesc,
        `<main><h1>About ${IDENTITY.searchName}</h1><p>${esc(aboutDesc)}</p><h2>What I do now</h2>${jobs}<h2>Hackathons</h2>${wins}<h2>Selected work</h2>${workList}</main>`,
      )
      const blogLd = {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        '@id': `${ORIGIN}/blog#blog`,
        url: `${ORIGIN}/blog`,
        name: `Blog, ${IDENTITY.searchName}`,
        inLanguage: 'en',
        author: { '@type': 'Person', name: IDENTITY.searchName, url: `${ORIGIN}/about` },
        blogPost: posts.map((p) => ({
          '@type': 'BlogPosting',
          headline: p.title,
          url: `${ORIGIN}/blog/${p.slug}`,
          datePublished: p.date,
          description: p.summary,
        })),
      }
      page(
        '/blog',
        `Blog, ${IDENTITY.searchName}`,
        'What I built and shipped, written up every Monday, Wednesday and Friday from what I pushed that week.',
        `<main><h1>Blog</h1>${postList}</main>`,
        `<script type="application/ld+json">${JSON.stringify(blogLd).replace(/</g, '\\u003c')}</script>`,
      )
      const json = (o: unknown) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`
      for (const w of DETAIL_PAGES()) {
        const d = w.detail!
        const path = `/work/${w.slug}`
        const live = d.links.find((l) => !l.href.includes('github.com'))
        const repo = d.links.find((l) => l.href.includes('github.com'))
        // Zentra and Relay are software people use; the others are websites.
        const app = w.title === 'Zentra' || w.title === 'Relay'
        const ld = {
          '@context': 'https://schema.org',
          '@type': app ? 'SoftwareApplication' : 'WebSite',
          name: w.title,
          description: d.intro,
          url: live?.href ?? `${ORIGIN}${path}`,
          image: `${ORIGIN}${w.image}`,
          ...(app ? { applicationCategory: 'DeveloperApplication' } : {}),
          creator: { '@type': 'Person', name: IDENTITY.searchName, url: `${ORIGIN}/about` },
          keywords: [...w.tags, ...(d.stack ?? [])].join(', '),
          ...(repo ? { codeRepository: repo.href } : {}),
        }
        const crumbs = {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: w.title, item: `${ORIGIN}${path}` },
          ],
        }
        const sections = d.sections.map((s) => `<h2>${esc(s.title)}</h2><ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`).join('')
        const links = d.links.map((l) => `<a href="${l.href}">${esc(l.label)}</a>`).join(' · ')
        page(
          path,
          `${w.title}, ${IDENTITY.searchName}`,
          d.intro,
          `<main><article><p>${esc(w.status)}</p><h1>${esc(w.title)}</h1><p>${esc(w.line)}</p><p>${esc(d.intro)}</p><p>Stage: ${esc(d.stage)}${d.role ? `. My role: ${esc(d.role)}` : ''}.</p>${sections}${d.stack?.length ? `<h2>Built with</h2><p>${d.stack.map(esc).join(', ')}</p>` : ''}${links ? `<p>${links}</p>` : ''}</article><p><a href="/">All work</a></p></main>`,
          `${json(ld)}${json(crumbs)}`,
        )
      }
      for (const p of posts) {
        const ld = {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: p.title,
          description: p.summary,
          datePublished: p.date,
          dateModified: p.date,
          keywords: p.tags,
          url: `${ORIGIN}/blog/${p.slug}`,
          mainEntityOfPage: `${ORIGIN}/blog/${p.slug}`,
          image: `${ORIGIN}/og.jpg?v=2`,
          author: { '@type': 'Person', name: IDENTITY.searchName, url: `${ORIGIN}/about` },
          publisher: { '@type': 'Person', name: IDENTITY.searchName },
          isPartOf: { '@id': `${ORIGIN}/blog#blog` },
          inLanguage: 'en',
        }
        const crumbs = {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${ORIGIN}/blog` },
            { '@type': 'ListItem', position: 3, name: p.title, item: `${ORIGIN}/blog/${p.slug}` },
          ],
        }
        const tagMeta = p.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .map((t) => `<meta property="article:tag" content="${esc(t)}" />`)
          .join('')
        page(
          `/blog/${p.slug}`,
          `${p.title}, ${IDENTITY.searchName}`,
          p.summary,
          `<main><article><h1>${esc(p.title)}</h1><p>${p.date}</p>${p.html}</article><p><a href="/blog">All posts</a></p></main>`,
          `<meta property="article:published_time" content="${p.date}" /><meta property="article:author" content="${ORIGIN}/about" />${tagMeta}<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script><script type="application/ld+json">${JSON.stringify(crumbs).replace(/</g, '\\u003c')}</script>`,
          'article',
        )
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), sitemap(), rss(), prerender()],
  server: { host: true },
})
