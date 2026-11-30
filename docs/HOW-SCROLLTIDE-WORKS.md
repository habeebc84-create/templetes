# How the ScrollTide templates page works

> **Analysis for inspiration only.** This note describes how the public page
> https://www.scrolltide.co/templates is built, read from its public HTML,
> response headers and JavaScript bundles on 30 Nov 2026. Nothing from
> ScrollTide (code, preview videos, images, template names, copy or branding)
> is used in Frameloom. No sign-in, no purchase and no premium download was
> made. Tools: `curl` for the public HTML, headers and JS chunks, simple text
> searches over them, and REA (`rea analyze-javascript-application`, morluto/rea
> 7.0.0) for a static map of the bundle.

## What the page is

A gallery that sells cinematic React hero sections, landing pages and 3D
websites. The page title calls them "animated hero section templates for
React", and the meta description says each comes "with a prompt that builds
it". Most cards are labelled **Premium**; a few are **Free**.

## Tech stack (observed)

| Layer | Evidence |
|---|---|
| Framework | `X-Powered-By: Next.js`; `/_next/static/chunks/…` files; a `turbopack-*.js` runtime chunk, so it is built with Next.js + Turbopack (App Router style RSC headers: `Vary: rsc, next-router-state-tree…`) |
| Hosting | `Server: Vercel`, `X-Vercel-Id` (iad1 region), `X-Vercel-Cache`; HSTS header set |
| Styling | Tailwind utility classes with a custom dark palette (ink background, off-white text, one blue-teal accent), `backdrop-blur` sticky header, a CSS grain layer |
| Fonts | Three `next/font` families preloaded as WOFF2: a grotesque display face, Inter for text and a monospace for labels |
| 3D | The word `three` appears in the page data many times — some templates are three.js scenes; the gallery itself only shows videos |
| Media | Preview clips (`.mp4`, a few `.webm`) served from a public Cloudflare R2 bucket (`pub-….r2.dev/previews/…`) |

## Grid and preview loading

- The listing is server-rendered: the HTML already contains every card
  (about 166 `<video>` elements on 30 Nov 2026, i.e. desktop and mobile
  variants), so the page is crawlable without JavaScript.
- Each video is `preload="none" muted loop playsInline` with a fixed
  `aspect-ratio` style, so no video bytes load up front and the grid does
  not jump (no layout shift).
- A small React hook creates an `IntersectionObserver` with a `200px`
  root margin: a clip **plays when it comes near the viewport and pauses
  when it leaves**. A second "near" hook delays mounting heavier parts until
  a card is close to the screen.
- The hook returns early when `prefers-reduced-motion: reduce` is set, so
  clips never autoplay for people who ask for less motion.

## Filters and tags

- Categories seen on cards: **Hero Section**, **Landing Page**, **3D Website**.
- Filter state lives in the URL query string (the bundles reference
  `searchParams` heavily), so filtered views can be shared and survive reload.
- Each card shows a type label plus a Free / Premium badge; Premium items lead
  to a paid product page.

## Effects around the gallery

- A thin promo bar at the very top (struck-through old price + current offer
  + pulsing dot).
- Sticky header that starts transparent and gains a border and blur as you
  scroll.
- Hover states on cards are CSS transitions; motion inside the cards comes
  from the pre-rendered videos, not live WebGL.

## What Frameloom does differently

| ScrollTide | Frameloom |
|---|---|
| Pre-recorded preview videos | Live previews: the real template code mounts on hover / in view and is torn down on leave, one card at a time |
| Mostly paid templates | All 7 templates free, MIT, source viewable and downloadable on each page |
| Next.js, SSR listing | Vite + React SPA, templates lazy-loaded; three.js only downloads when a 3D template is opened |
| Prompt that builds the template | The template file itself, one `mount()` function, plus usage snippets |

Ideas we took (as patterns, re-implemented from scratch): URL-synced filters,
play-near-viewport previews that respect reduced motion, fixed aspect-ratio
cards to avoid layout shift, and a Free/Premium-style badge (ours always reads
"Free").

## REA run (static, inert)

- `rea analyze-web-bundle` against a headless Chrome tab returned
  `target_not_allowed` in this environment, so the public JS chunks were
  fetched with `curl` and analysed offline with
  `rea analyze-javascript-application` instead.
- Result: 11 JavaScript files parsed with no parse failures, ~210k AST nodes
  visited, 96 findings; no Electron boundaries (as expected for a website).
  Coverage is partial: three large chunks hit REA's semantic-graph budget, so
  only their static/module facts were kept. Bundle code was parsed as text
  and never executed.
- The play/pause-on-view logic and the reduced-motion guard above were read
  directly from the minified chunk that holds the gallery card component.
