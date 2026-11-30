import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CATEGORIES, TEMPLATES, bySlug } from '../templates/registry'
import { filterTemplates } from '../lib/filter'
import { TemplateCard } from '../components/TemplateCard'
import { LivePreview } from '../components/LivePreview'
import { Reveal } from '../components/Reveal'
import { useReducedMotion } from '../lib/useReducedMotion'

const TECH = ['three.js', 'WebGL2', 'GLSL', 'SVG', 'Canvas 2D', 'Web Audio', 'Variable fonts', 'Scroll progress', 'backdrop-filter', 'Raycasting']

export function Home() {
  const reduced = useReducedMotion()
  const [params, setParams] = useSearchParams()
  const category = params.get('type')
  const validCategory = category && (CATEGORIES as string[]).includes(category) ? category : null
  const [query, setQuery] = useState(params.get('q') ?? '')
  const results = useMemo(() => filterTemplates(TEMPLATES, validCategory, query), [validCategory, query])
  const featured = bySlug('grainfield')!

  useEffect(() => { document.title = 'Frameloom — free cinematic hero templates you can read and keep' }, [])

  const update = (next: { type?: string | null; q?: string }) => {
    const p = new URLSearchParams(params)
    if ('type' in next) { if (next.type) p.set('type', next.type); else p.delete('type') }
    if ('q' in next) { if (next.q) p.set('q', next.q); else p.delete('q') }
    setParams(p, { replace: true, preventScrollReset: true })
  }

  const counts = (c: string | null) => filterTemplates(TEMPLATES, c, '').length

  return (
    <>
      <section className="threads relative border-b border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-20">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber">{TEMPLATES.length} templates · all free · MIT</p>
            <h1 className="mt-5 font-display text-[clamp(44px,7.4vw,104px)] font-light leading-[0.92] tracking-[-0.03em]">
              Hero sections<br />that <em className="font-medium italic text-amber">move</em>,<br />with the source<br />left open.
            </h1>
            <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-muted sm:text-lg">
              Frameloom is a small gallery of original, cinematic hero sections and landing pages — 3D, shaders, cursor and scroll effects. Every one runs live in your browser, and every one ships with readable code you can copy or download.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#gallery" className="rounded-full bg-amber px-6 py-3.5 text-sm font-bold text-ink hover:bg-paper">Browse templates</a>
              <Link to="/t/orbitcan" className="rounded-full border border-line-strong px-6 py-3.5 text-sm font-bold text-paper hover:border-amber">Try the 3D can</Link>
            </div>
          </div>
          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] border border-line-strong bg-ink-2 shadow-[0_40px_120px_-40px_#000]" aria-label={`Live demo: ${featured.name}`} role="img">
              <div inert className="absolute inset-0"><LivePreview template={featured} running preview reducedMotion={reduced} /></div>
            </div>
            <p className="mt-3 flex justify-between font-mono text-[11px] uppercase tracking-wider text-muted"><span>Live · {featured.name}</span><span>WebGL2 · 0 dependencies</span></p>
          </div>
        </div>
        <div className="overflow-hidden border-t border-line py-3" aria-hidden="true">
          <div className="marquee flex w-max gap-10 whitespace-nowrap font-mono text-xs uppercase tracking-[0.2em] text-muted">
            {[...TECH, ...TECH].map((t, i) => <span key={i}>{t} <span className="text-amber">✦</span></span>)}
          </div>
        </div>
      </section>

      <section id="gallery" className="mx-auto max-w-7xl scroll-mt-20 px-4 pt-16 sm:px-6" aria-labelledby="gallery-h">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="gallery-h" className="font-display text-4xl font-light tracking-tight sm:text-5xl">The gallery</h2>
            <p className="mt-2 text-muted">Hover a card (or scroll on a phone) to play it. Open one for the full demo and code.</p>
          </div>
          <div className="w-full md:w-80">
            <label htmlFor="search" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">Search</label>
            <input id="search" type="search" value={query} maxLength={80} placeholder="three.js, scroll, typewriter…"
              onChange={(e) => { setQuery(e.target.value); update({ q: e.target.value.trim() }) }}
              className="w-full rounded-full border border-line-strong bg-ink-2 px-4 py-3 text-sm text-paper placeholder:text-muted/80 focus:border-amber focus:outline-none" />
          </div>
        </Reveal>

        <div role="group" aria-label="Filter by type" className="mt-8 flex flex-wrap gap-2">
          {[null, ...CATEGORIES].map((c) => {
            const on = validCategory === c
            return (
              <button key={c ?? 'all'} type="button" aria-pressed={on} onClick={() => update({ type: c })}
                className={`rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors ${on ? 'border-paper bg-paper text-ink' : 'border-line-strong text-paper hover:border-amber'}`}>
                {c ?? 'All'} <span className={`ml-1 font-mono text-xs ${on ? 'text-ink/70' : 'text-muted'}`}>{counts(c)}</span>
              </button>
            )
          })}
        </div>

        <p className="sr-only" role="status" aria-live="polite">{results.length} templates shown</p>

        {results.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-line-strong p-10 text-center">
            <p className="font-display text-2xl">Nothing matches “{query}”.</p>
            <button type="button" className="mt-4 rounded-full border border-line-strong px-5 py-2.5 text-sm hover:border-amber" onClick={() => { setQuery(''); update({ q: '', type: null }) }}>Clear filters</button>
          </div>
        ) : (
          <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((t, i) => (
              <li key={t.slug}><Reveal delay={(i % 3) * 80}><TemplateCard template={t} index={TEMPLATES.indexOf(t)} reducedMotion={reduced} /></Reveal></li>
            ))}
          </ul>
        )}
      </section>

      <section className="mx-auto mt-24 max-w-7xl px-4 sm:px-6" aria-labelledby="how-h">
        <Reveal className="grid gap-8 rounded-[28px] border border-line bg-ink-2 p-8 sm:p-12 md:grid-cols-3">
          <h2 id="how-h" className="font-display text-3xl font-light leading-tight md:col-span-3 sm:text-4xl">One function per template.</h2>
          {[
            ['01', 'Pick one', 'Every template is a single TypeScript file with no framework lock-in.'],
            ['02', 'Drop it in', 'Call mount(element) and it builds its own markup, styles and canvas.'],
            ['03', 'Make it yours', 'Change the copy, the colours and the maths. It is MIT: no credit required.'],
          ].map(([n, h, p]) => (
            <div key={n}>
              <p className="font-mono text-xs text-amber">{n}</p>
              <h3 className="mt-2 font-display text-xl">{h}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p}</p>
            </div>
          ))}
        </Reveal>
      </section>
    </>
  )
}
