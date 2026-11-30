# Frameloom

An open gallery of **original, free, cinematic hero sections and landing pages** — 3D, shaders, cursor and scroll effects. Every template runs live in the browser and ships with readable source you can copy or download.

## Templates

| # | Template | Type | What it does | Needs |
|---|---|---|---|---|
| 01 | Orbitcan | 3D Website | Soda can modelled in code (LatheGeometry + canvas label), drag to spin, 3 flavours repaint the scene | `three` |
| 02 | Gazeline | Hero Section | SVG clay character follows the cursor; headline halves swap variable-font weight | — |
| 03 | Grainfield | Hero Section | Raw WebGL2 noise planet through a 4×4 Bayer dither; pointer leaves hot grain | — |
| 04 | Driftline | Landing Page | Scroll-driven dusk-to-night valley: parallax hills, rising moon, sleeper train, word reveal | — |
| 05 | Glasswait | Hero Section | Liquid-glass pill morphs into an email field; valid address bursts into sparks (demo, sends nothing) | — |
| 06 | Keystrike | Landing Page | Type like a typewriter: per-letter tilt and ink, carriage, Web Audio bell, tear-off sheet, red prompts | — |
| 07 | Tidepool | 3D Website | Shader water plane, click to drop ripples, lily pads float on the same wave maths | `three` |

Each template is one file in `src/templates/` exporting:

```ts
mount(el: HTMLElement, opts: { preview: boolean; reducedMotion: boolean }): { destroy(): void }
```

Give the element a size (`position: relative; height: 100vh`), call `mount`, and call `destroy()` when you are done.

## Site features

- Dark gallery grid; cards play a **live** preview on hover (on phones: when the card is mostly on screen). Only one card runs at a time, so WebGL contexts stay low.
- Filters (All / Hero Section / Landing Page / 3D Website) and search, both kept in the URL (`?type=…&q=…`).
- A page per template: full live demo, restart, full screen, **View code** with line numbers, copy, download the `.ts` file, plain and React usage snippets.
- Lenis smooth scroll, scroll reveals, film grain, marquee.
- Reduced motion: cards stay still, demos open on a still frame with a “Play animation anyway” button; grain, marquee and reveals are switched off.
- Keyboard: skip link, focus rings, arrow-key tabs, labelled inputs, live-region status messages.

## Stack

React 19 · React Router 7 · Vite 8 · TypeScript · Tailwind CSS 4 · three.js 0.187 (lazy-loaded) · Lenis · Fraunces, Manrope, JetBrains Mono (self-hosted via Fontsource, OFL).

```bash
npm install
npm run dev      # local
npm test         # unit tests (filter/search)
npm run build    # type-check + production build
```

`scripts/browser-check.cjs` is a Playwright headless check (all pages at 390 px and 1366 px, console errors, sideways scroll, every demo, filters, search, code download, reduced motion).

## Security

Static site, no backend, no accounts, no secrets, no analytics. `vercel.json` sets a strict Content-Security-Policy (`script-src 'self'`, `connect-src 'self'`, `frame-ancestors 'none'`), HSTS, `nosniff`, `Referrer-Policy` and `Permissions-Policy`. The waitlist field validates in the browser and sends nothing.

## Originality and licence

Frameloom is an **original project inspired by public cinematic template galleries** (see `docs/HOW-SCROLLTIDE-WORKS.md` for the inspiration-only analysis). It contains **no ScrollTide assets**: no code, preview videos, images, template names, copy or branding were copied. All templates, names, writing and visuals were made for this repo.

Code: MIT (see `LICENSE`). Fonts: SIL Open Font Licence. three.js, React, Lenis, Tailwind: MIT.
