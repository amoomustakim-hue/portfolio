/**
 * The work on the home page, in two groups. Every card is a screenshot or a
 * frame of the real thing and opens the live site, or its code where there is
 * no public site yet. Nothing here is a mock-up.
 */
export type Work = {
  title: string
  line: string
  year: string
  tags: string[]
  /** Status as it really is: Live, In development, Concept, Fan concept. */
  status: string
  /** Parts of the work, listed under the card (SheDrives is a website, a WhatsApp bot and an app). */
  parts?: string[]
  image: string
  /** The live site or public code. Left out for private work with nothing public to open yet. */
  href?: string
  /** A details page at /work/<slug>. Development work has one; its card opens it. */
  slug?: string
  detail?: Detail
}

/** What a product's details page says. Every line comes from the product's own code, pull requests or live site. */
export type Detail = {
  /** One short paragraph under the title. */
  intro: string
  /** What I do on it. */
  role?: string
  /** Where it stands, said plainly. */
  stage: string
  sections: { title: string; items: string[] }[]
  stack?: string[]
  links: { label: string; href: string }[]
  /** Blog posts are matched by this tag. */
  blogTag?: string
}

export const DETAIL_PAGES = (): Work[] => DEVELOPMENT.filter((w) => w.slug && w.detail)
export const workBySlug = (slug: string) => DETAIL_PAGES().find((w) => w.slug === slug)

const host = (href: string) => href.replace(/^https?:\/\//, '').replace(/\/$/, '')
export const urlOf = (w: Work) => (w.href ? host(w.href) : '')

export const DEVELOPMENT: Work[] = [
  {
    title: 'Cravvingss',
    line: 'The whole food business in one chat. Kitchens take orders, payments and riders on WhatsApp.',
    year: '2026',
    tags: ['Product', 'Backend', 'WhatsApp'],
    status: 'Live in Yaba',
    image: '/img/work/cravvingss-landing.jpg',
    href: 'https://cravvingss.shop',
    slug: 'cravvingss',
    detail: {
      intro:
        'Cravvingss is a food marketplace for Lagos that runs in one WhatsApp chat. People discover food and order it by chatting, kitchens take orders and payments, and riders deliver. Cravvingss Events brings the same ordering to festivals, fairs and pop-ups.',
      role: 'Lead Software Engineer',
      stage: 'Live, serving Yaba, Lagos',
      sections: [
        {
          title: 'For people ordering',
          items: [
            'Order food by chatting on WhatsApp, and pay in the same flow.',
            'At events, scan a QR poster, fill one basket from every stall and pay once.',
            'Food is handed over at the stall with a QR code.',
          ],
        },
        {
          title: 'For kitchens and stalls',
          items: [
            'A dashboard for orders, menu, wallet and sales, on a phone or a laptop.',
            'An overview with figures against last month, a six-month sales chart and recent orders.',
            'Payments are split straight to each vendor, and stalls can refund an order they can’t serve.',
          ],
        },
        {
          title: 'For event organisers',
          items: [
            'Apply with a five-step form and get reviewed, then run a multi-vendor event or in-house catering.',
            'Stalls join from the event’s vendor link, and helpers get their own logins for the counter.',
            'Events close themselves and send a sales report, by stall and by order.',
          ],
        },
      ],
      stack: ['Next.js', 'Fastify', 'Prisma', 'PostgreSQL', 'Redis', 'WhatsApp Cloud API', 'Paystack'],
      links: [{ label: 'Visit cravvingss.shop', href: 'https://cravvingss.shop' }],
      blogTag: 'Cravvingss',
    },
  },
  {
    title: 'KIMTECH',
    line: 'The website for KIMTECH Technologies Ltd, my product company in Lagos, with Cravvingss as its first product.',
    year: '2026',
    tags: ['Company site', 'Motion'],
    status: 'Live',
    image: '/img/work/kimtech-site.jpg',
    href: 'https://kimtech.vercel.app',
    slug: 'kimtech',
    detail: {
      intro:
        'KIMTECH Technologies Ltd is the Lagos product company behind Cravvingss. We design, build and run our own software for the businesses that use it every day: no client projects and no agency work. This is the company’s website, and it showcases Cravvingss with real WhatsApp screenshots.',
      role: 'Founder and CEO; designed and built the site',
      stage: 'Live',
      sections: [
        {
          title: 'The company',
          items: [
            'KIMTECH Technologies Ltd, RC 9771649, incorporated on 13 August 2026 in Yaba, Lagos.',
            'What we build: AI and automation, and web and mobile apps, designed and built by the same small team.',
            'First product: Cravvingss, food ordering in one WhatsApp chat.',
          ],
        },
        {
          title: 'The site',
          items: [
            'Scroll animations with GSAP ScrollTrigger and Lenis; visitors who prefer reduced motion get a still page.',
            'Every fact and line of copy lives in one file, so the site stays accurate as the company grows.',
            'Deployed on Vercel from main, with preview links for every branch.',
          ],
        },
      ],
      stack: ['React', 'TypeScript', 'Vite', 'GSAP', 'Lenis', 'Vercel'],
      links: [{ label: 'Visit kimtech.vercel.app', href: 'https://kimtech.vercel.app' }],
    },
  },
  {
    title: 'SheDrives',
    line: 'Rides with women drivers in Nigeria. I lead the engineering across all three parts.',
    year: '2026',
    tags: ['Product', 'Mobile app', 'Backend'],
    status: 'Live',
    parts: ['Website', 'WhatsApp booking bot', 'Rider and driver app'],
    image: '/img/work/shedrives-site.jpg',
    href: 'https://shedrivesng.com',
    slug: 'shedrives',
    detail: {
      intro:
        'SheDrives is ride hailing in Nigeria where every driver is a woman, and riders can be anyone. It has three parts: the website, a WhatsApp booking bot, and a rider and driver app.',
      role: 'Lead Software Engineer across all three parts',
      stage: 'Live',
      sections: [
        {
          title: 'Booking',
          items: [
            'Book a ride on WhatsApp or on the booking page.',
            'Choose your driver from one list, nearest first; the driver you choose gets 2 minutes to accept.',
            'Drivers get at least 30 minutes to answer a booking, and riders an hour to pay.',
          ],
        },
        {
          title: 'The app',
          items: [
            'A rider and driver app for iPhone and Android.',
            'Ride updates arrive the moment they change, and as push notifications on a locked phone.',
            'Drivers get a morning reminder on WhatsApp to go online.',
          ],
        },
        {
          title: 'Under the hood',
          items: [
            'Runs on its own server, deployed from GitHub with automatic rollback.',
            'Backups four times a day, with a restore test every week.',
            'Load-tested with 3,000 simulated users, running as four backend copies.',
            'Watched from outside every 5 minutes, with a WhatsApp alert to the team.',
          ],
        },
      ],
      stack: ['Next.js', 'Fastify', 'PostgreSQL', 'Expo', 'React Native', 'WhatsApp Cloud API', 'Paystack'],
      links: [{ label: 'Visit shedrivesng.com', href: 'https://shedrivesng.com' }],
      blogTag: 'SheDrives',
    },
  },
  {
    title: 'Wackowrld',
    line: 'A streetwear store you enter rather than browse.',
    year: '2026',
    tags: ['E-commerce', 'Frontend'],
    status: 'Live',
    image: '/img/work/wackowrld-site.jpg',
    href: 'https://wackowrld.shop',
    slug: 'wackowrld',
    detail: {
      intro:
        'Wackowrld is a streetwear store you enter rather than browse, made for people who were never going to blend in.',
      stage: 'Live',
      sections: [],
      links: [{ label: 'Visit wackowrld.shop', href: 'https://wackowrld.shop' }],
    },
  },
  {
    title: 'Zentra',
    line: 'Server monitoring with Claude on call. Alerts reach your phone, and a fix runs only after you approve it.',
    year: '2026',
    tags: ['Product', 'DevOps', 'AI'],
    status: 'SaaS in development',
    parts: ['Monitoring agent', 'Dashboard', 'Claude MCP server'],
    image: '/img/work/zentra-site.jpg',
    slug: 'zentra',
    detail: {
      intro:
        'Zentra is server monitoring with Claude on call. A small agent reports from each server, alerts reach your phone, and Claude can investigate and propose a fix that only runs after you approve it. I run it on my own servers today, and I’m building it into a SaaS for anyone with a few servers to look after.',
      role: 'Founder and engineer',
      stage: 'SaaS in development. Running on my own servers; not open to sign-ups yet.',
      sections: [
        {
          title: 'Monitoring',
          items: [
            'A read-only agent on each server: CPU, memory, disk and network every 15 seconds.',
            'Every minute: services, listening ports, containers, error logs, SSH logins and fail2ban activity.',
            'App health and certificate checks every minute, with uptime over 24 hours and 30 days.',
          ],
        },
        {
          title: 'Alerts and Claude',
          items: [
            'Alerts for servers offline, high usage, containers down, failed services, SSH brute force, apps down and certificates expiring.',
            'Claude investigates an alert with read-only tools and can propose a fix from a fixed list.',
            'Nothing runs until a person approves it; reboots and IP blocks need the owner and two-factor sign-in.',
            'An MCP server lets Claude Code read the fleet and propose fixes, with no shell at any level.',
          ],
        },
        {
          title: 'Built as a SaaS',
          items: [
            'Organisations, roles and team invitations, with two-factor sign-in.',
            'Plans for one person up to whole teams.',
            'Daily or weekly summary emails, and a one-command install for your own server.',
          ],
        },
      ],
      stack: ['Next.js', 'Fastify', 'Prisma', 'PostgreSQL', 'Go', 'MCP', 'Claude'],
      links: [],
      blogTag: 'Zentra',
    },
  },
  {
    title: 'Relay',
    line: 'Spending rules for AI agents, enforced by a Solana program instead of a private key.',
    year: '2026',
    tags: ['Solana', 'Rust', 'AI agents'],
    status: 'Dev3pack hackathon',
    parts: ['Solana program', 'SDKs and CLI', 'MCP server', 'Studio'],
    image: '/img/work/relay-site.jpg',
    href: 'https://github.com/amoomustakim-hue/relay',
    slug: 'relay',
    detail: {
      intro:
        'Relay lets AI agents spend money on Solana under rules the blockchain itself enforces. An owner deposits tokens into an Execution Account and gives an agent a narrow, revocable allowance instead of a private key. I built it for the Dev3pack hackathon.',
      role: 'Designed and built it',
      stage: 'Hackathon project for Dev3pack. Live on Solana Devnet, open source, not audited.',
      sections: [
        {
          title: 'What the program enforces',
          items: [
            'Per-payment and daily limits, approved recipients and programs, and agent expiry.',
            'Owner approval above a threshold, and a circuit breaker that freezes the account at a daily cap.',
            'Every payment states its purpose, recorded on-chain.',
            'Proven on Devnet: over-limit, unapproved-recipient, suspended and revoked requests all failed inside the program.',
          ],
        },
        {
          title: 'What’s built',
          items: [
            'The Relay Core program, with 54 program tests and 12 policy-engine tests.',
            'TypeScript and Python SDKs, a 33-command CLI and an MCP server with 10 tools.',
            'A runtime that indexes activity and sends signed webhooks, and Relay Studio, a dashboard showing live Devnet data.',
          ],
        },
      ],
      stack: ['Rust', 'Anchor', 'Solana', 'TypeScript', 'Python', 'Next.js', 'MCP'],
      links: [
        { label: 'Open Relay Studio', href: 'https://amoomustakim-hue.github.io/relay/' },
        { label: 'Code on GitHub', href: 'https://github.com/amoomustakim-hue/relay' },
      ],
      blogTag: 'Relay',
    },
  },
]

export const DESIGN: Work[] = [
  {
    title: 'Chidinma',
    line: 'A model portfolio for Chidinma Okonkwo: black and white, editorial and quiet, built around her photographs.',
    year: '2026',
    tags: ['Portfolio', 'Editorial'],
    status: 'Model portfolio',
    image: '/img/work/chidinma-site.jpg',
  },
  {
    title: 'Noir',
    line: 'N/01, a car commercial in seven shots that you drive with the scroll wheel.',
    year: '2026',
    tags: ['Concept film', 'Scroll'],
    status: 'Concept',
    image: '/img/work/noir-site.jpg',
    href: 'https://noir-kappa-two.vercel.app',
  },
  {
    title: 'Asake, M$NEY',
    line: 'An unofficial fan concept: a marble cover that crumbles into the artist underneath.',
    year: '2026',
    tags: ['Music', 'WebGL'],
    status: 'Fan concept',
    image: '/img/work/asake-site.jpg',
    href: 'https://mr-money-one.vercel.app',
  },
  {
    title: 'Shanghai',
    line: 'City Archive / 001, the Huangpu scrolled from daylight into night.',
    year: '2026',
    tags: ['Immersive', 'Scroll film'],
    status: 'Live',
    image: '/media/shanghai-poster.jpg',
    href: 'https://shanghai-city.vercel.app',
  },
  {
    title: 'ami',
    line: 'The Art of Scent, a perfume house you walk into one scroll at a time.',
    year: '2026',
    tags: ['Luxury', 'E-commerce'],
    status: 'Live',
    image: '/img/work/ami-site.jpg',
    href: 'https://ami-one-rho.vercel.app',
  },
]
