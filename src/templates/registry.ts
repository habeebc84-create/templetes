export type Category = 'Hero Section' | 'Landing Page' | '3D Website'
export type MountOptions = { preview: boolean; reducedMotion: boolean }
export type Mounted = { destroy(): void }
export type TemplateModule = { mount(el: HTMLElement, opts: MountOptions): Mounted }

export type TemplateMeta = {
  slug: string
  name: string
  category: Category
  tagline: string
  description: string
  howTo: string[]
  tech: string[]
  deps: string[]
  accent: string
  poster: string
  load: () => Promise<TemplateModule>
  source: () => Promise<string>
}

export const CATEGORIES: Category[] = ['Hero Section', 'Landing Page', '3D Website']

export const TEMPLATES: TemplateMeta[] = [
  {
    slug: 'orbitcan',
    name: 'Orbitcan',
    category: '3D Website',
    tagline: 'A soda can modelled in code, floating in its own fizz.',
    description:
      'A Three.js product hero. The can is a LatheGeometry with a label drawn on a canvas at runtime, so there are no model files to ship. Drag it to spin, and each flavour repaints the label, the background and the headline.',
    howTo: ['Drag the can left or right to spin it.', 'Pick Yuzu, Hibiscus or Matcha to change flavour.'],
    tech: ['three.js', 'LatheGeometry', 'InstancedMesh', 'CanvasTexture'],
    deps: ['three'],
    accent: '#f4d35e',
    poster: 'radial-gradient(60% 70% at 66% 50%, #f4d35e 0 14%, #6f8f3a 32%, #203a2c 70%)',
    load: () => import('./orbitcan'),
    source: () => import('./orbitcan.ts?raw').then((m) => m.default),
  },
  {
    slug: 'gazeline',
    name: 'Gazeline',
    category: 'Hero Section',
    tagline: 'A clay character who watches your cursor back.',
    description:
      'An SVG character whose head, eyes and blinks follow the pointer with frame-rate-independent easing. The two halves of the headline trade font weight depending on which way it is looking, using the variable weight axis of Fraunces.',
    howTo: ['Move your pointer around the frame.', 'Click anywhere to surprise it.'],
    tech: ['SVG', 'Variable fonts', 'Pointer events'],
    deps: [],
    accent: '#f19a74',
    poster: 'radial-gradient(70% 80% at 50% 100%, #f7c9a4 0 20%, #b9583f 45%, #2a1d2e 78%)',
    load: () => import('./gazeline'),
    source: () => import('./gazeline.ts?raw').then((m) => m.default),
  },
  {
    slug: 'grainfield',
    name: 'Grainfield',
    category: 'Hero Section',
    tagline: 'A noise planet printed through a two-ink dither.',
    description:
      'A raw WebGL2 fragment shader: a lit fbm-noise sphere is quantised through a 4×4 Bayer matrix into two inks, so the whole frame reads like a risograph print. The pointer leaves a short trail of hot grain that fades out.',
    howTo: ['Move your pointer across the planet to heat the grain.'],
    tech: ['WebGL2', 'GLSL', 'Ordered dither'],
    deps: [],
    accent: '#c6f26a',
    poster: 'radial-gradient(40% 55% at 62% 52%, #c6f26a 0 30%, #2f5a2c 55%, #0b1410 80%)',
    load: () => import('./grainfield'),
    source: () => import('./grainfield.ts?raw').then((m) => m.default),
  },
  {
    slug: 'driftline',
    name: 'Driftline',
    category: 'Landing Page',
    tagline: 'Scroll from dusk to night as a sleeper train crosses the valley.',
    description:
      'A scroll-driven landing page that pins a layered valley scene. Scroll progress drives the sky colour, the moon, three parallax hill layers, a lit train and a word-by-word headline, then hands over to normal content sections and a call to action.',
    howTo: ['Scroll inside the frame to travel from dusk to night.'],
    tech: ['Scroll progress', 'Sticky pinning', 'SVG parallax'],
    deps: [],
    accent: '#ffd27a',
    poster: 'linear-gradient(to bottom, #78468c 0%, #ffaa78 55%, #2a1d40 56%, #170f28 100%)',
    load: () => import('./driftline'),
    source: () => import('./driftline.ts?raw').then((m) => m.default),
  },
  {
    slug: 'glasswait',
    name: 'Glasswait',
    category: 'Hero Section',
    tagline: 'A frosted pill that stretches into an email field.',
    description:
      'A waitlist hero with drifting aurora orbs on a 2D canvas behind a liquid-glass pill made from layered gradients and backdrop-filter. The pill morphs into an email field; a valid address bursts into sparks. It is a front-end demo: nothing is sent anywhere.',
    howTo: ['Press “Join the waitlist”.', 'Type an email address and press Join or Enter.'],
    tech: ['Canvas 2D', 'backdrop-filter', 'CSS transitions'],
    deps: [],
    accent: '#b9c4ff',
    poster: 'radial-gradient(50% 60% at 30% 40%, #5b6cff88, transparent), radial-gradient(50% 60% at 70% 60%, #ff7ab688, transparent), #0a0d1c',
    load: () => import('./glasswait'),
    source: () => import('./glasswait.ts?raw').then((m) => m.default),
  },
  {
    slug: 'keystrike',
    name: 'Keystrike',
    category: 'Landing Page',
    tagline: 'A writing app you type into like a typewriter.',
    description:
      'A landing hero for a quiet writing app. Every letter lands with its own small tilt and ink weight, a carriage steps along the top, Web Audio clicks and rings a bell near the margin. Tear off the sheet or ask for a prompt typed in red ribbon. Works with a phone keyboard too.',
    howTo: ['Click the sheet and type.', 'Use “Give me a prompt” or “Tear off the sheet”.'],
    tech: ['Web Audio', 'DOM typography', 'Input mirroring'],
    deps: [],
    accent: '#d8b26b',
    poster: 'linear-gradient(180deg, #2b2621 0 18%, #fbf6ea 18% 82%, #2b2621 82%)',
    load: () => import('./keystrike'),
    source: () => import('./keystrike.ts?raw').then((m) => m.default),
  },
  {
    slug: 'tidepool',
    name: 'Tidepool',
    category: '3D Website',
    tagline: 'Drop ripples into a shader pool with floating lily pads.',
    description:
      'A Three.js scene with a vertex-displaced water plane. Clicks are raycast onto the water and stored as ripple sources in a uniform array; the lily pads bob on a CPU copy of the same wave maths, so they ride the ripples exactly.',
    howTo: ['Click or tap the water to drop a ripple.'],
    tech: ['three.js', 'ShaderMaterial', 'Raycasting'],
    deps: ['three'],
    accent: '#5fd3c0',
    poster: 'linear-gradient(180deg, #061a1f 0 35%, #0e4b4a 70%, #1c8580 100%)',
    load: () => import('./tidepool'),
    source: () => import('./tidepool.ts?raw').then((m) => m.default),
  },
]

export const bySlug = (slug: string) => TEMPLATES.find((t) => t.slug === slug)
