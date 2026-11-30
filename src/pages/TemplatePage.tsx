import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { TEMPLATES, bySlug } from '../templates/registry'
import { LivePreview } from '../components/LivePreview'
import { useReducedMotion } from '../lib/useReducedMotion'
import { NotFound } from './NotFound'

export function TemplatePage() {
  const { slug = '' } = useParams()
  const t = bySlug(slug)
  const reduced = useReducedMotion()
  const [tab, setTab] = useState<'demo' | 'code'>('demo')
  const [code, setCode] = useState<string | null>(null)
  const [restart, setRestart] = useState(0)
  const [copied, setCopied] = useState('')
  const [forceMotion, setForceMotion] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const tabDemo = useRef<HTMLButtonElement>(null)
  const tabCode = useRef<HTMLButtonElement>(null)

  useEffect(() => { setTab('demo'); setCode(null); setCopied('') }, [slug])
  useEffect(() => { if (t) document.title = `${t.name} — ${t.category} · Frameloom` }, [t])
  useEffect(() => {
    if (!t) return
    let live = true
    t.source().then((s) => { if (live) setCode(s) })
    return () => { live = false }
  }, [t])

  if (!t) return <NotFound />
  const i = TEMPLATES.indexOf(t)
  const prev = TEMPLATES[(i - 1 + TEMPLATES.length) % TEMPLATES.length]
  const next = TEMPLATES[(i + 1) % TEMPLATES.length]
  const file = `${t.slug}.ts`
  const usage = `import { mount } from './${t.slug}'

const el = document.querySelector('#hero')! // give it a size, e.g. height: 100vh; position: relative
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const demo = mount(el, { preview: false, reducedMotion })
// later: demo.destroy()`
  const react = `import { useEffect, useRef } from 'react'
import { mount } from './${t.slug}'

export function Hero() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
    const demo = mount(ref.current!, { preview: false, reducedMotion })
    return () => demo.destroy()
  }, [])
  return <div ref={ref} style={{ position: 'relative', height: '100vh' }} />
}`

  const copy = async (text: string, what: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(`${what} copied`) } catch { setCopied('Copy failed — select the text instead') }
    window.setTimeout(() => setCopied(''), 2500)
  }
  const download = () => {
    if (!code) return
    const url = URL.createObjectURL(new Blob([code], { type: 'text/plain;charset=utf-8' }))
    const a = document.createElement('a'); a.href = url; a.download = file; a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const fullscreen = () => { frame.current?.requestFullscreen?.().catch(() => {}) }
  const onTabKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const nextTab = tab === 'demo' ? 'code' : 'demo'
      setTab(nextTab); (nextTab === 'demo' ? tabDemo : tabCode).current?.focus()
    }
  }
  const motionOff = reduced && !forceMotion

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="font-mono text-xs uppercase tracking-wider text-muted">
        <Link to="/" className="hover:text-paper">Templates</Link> <span aria-hidden="true">/</span>{' '}
        <Link to={`/?type=${encodeURIComponent(t.category)}#gallery`} className="hover:text-paper">{t.category}</Link> <span aria-hidden="true">/</span>{' '}
        <span className="text-paper" aria-current="page">{t.name}</span>
      </nav>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <h1 className="font-display text-[clamp(44px,7vw,92px)] font-light leading-[0.95] tracking-[-0.03em]">{t.name}</h1>
          <p className="mt-3 max-w-[60ch] text-lg text-muted">{t.tagline}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-amber px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink">Free · MIT</span>
          <span className="rounded-full border border-line-strong px-3 py-1.5 font-mono text-xs uppercase tracking-wider">{t.category}</span>
          {t.deps.length ? <span className="rounded-full border border-line-strong px-3 py-1.5 font-mono text-xs uppercase tracking-wider">needs {t.deps.join(', ')}</span> : <span className="rounded-full border border-line-strong px-3 py-1.5 font-mono text-xs uppercase tracking-wider">0 dependencies</span>}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="View" className="inline-flex rounded-full border border-line-strong p-1" onKeyDown={onTabKey}>
          <button ref={tabDemo} role="tab" id="tab-demo" aria-controls="panel-demo" aria-selected={tab === 'demo'} tabIndex={tab === 'demo' ? 0 : -1} onClick={() => setTab('demo')}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === 'demo' ? 'bg-paper text-ink' : 'text-paper'}`}>Live demo</button>
          <button ref={tabCode} role="tab" id="tab-code" aria-controls="panel-code" aria-selected={tab === 'code'} tabIndex={tab === 'code' ? 0 : -1} onClick={() => setTab('code')}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === 'code' ? 'bg-paper text-ink' : 'text-paper'}`}>View code</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {tab === 'demo' ? (
            <>
              <button type="button" onClick={() => setRestart((n) => n + 1)} className="rounded-full border border-line-strong px-4 py-2 text-sm hover:border-amber">Restart</button>
              <button type="button" onClick={fullscreen} className="rounded-full border border-line-strong px-4 py-2 text-sm hover:border-amber">Full screen</button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => code && copy(code, 'Source')} disabled={!code} className="rounded-full border border-line-strong px-4 py-2 text-sm hover:border-amber disabled:opacity-50">Copy code</button>
              <button type="button" onClick={download} disabled={!code} className="rounded-full bg-amber px-4 py-2 text-sm font-bold text-ink hover:bg-paper disabled:opacity-50">Download {file}</button>
            </>
          )}
        </div>
      </div>
      <p role="status" aria-live="polite" className="mt-2 h-5 text-sm text-amber">{copied}</p>

      <div id="panel-demo" role="tabpanel" aria-labelledby="tab-demo" hidden={tab !== 'demo'}>
        {reduced && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-ink-2 px-4 py-3 text-sm text-muted">
            <span>Your device asks for reduced motion, so this demo shows a still frame.</span>
            <button type="button" className="rounded-full border border-line-strong px-3 py-1.5 text-paper hover:border-amber" aria-pressed={forceMotion} onClick={() => setForceMotion((v) => !v)}>{forceMotion ? 'Show still frame' : 'Play animation anyway'}</button>
          </div>
        )}
        <div ref={frame} data-native-scroll data-lenis-prevent className="relative h-[min(78vh,760px)] min-h-[440px] overflow-hidden rounded-[22px] border border-line-strong bg-ink-2">
          {tab === 'demo' && <LivePreview template={t} running preview={false} reducedMotion={motionOff} restartKey={restart} />}
        </div>
      </div>

      <div id="panel-code" role="tabpanel" aria-labelledby="tab-code" hidden={tab !== 'code'}>
        <div data-native-scroll data-lenis-prevent className="max-h-[78vh] overflow-auto rounded-[22px] border border-line-strong bg-ink-2 p-5 font-mono text-[12.5px] leading-6 text-paper/90" tabIndex={0} aria-label={`Source code of ${file}`}>
          {code ? <pre className="code"><code>{code.split('\n').map((l, n) => <span className="ln" key={n}>{l || ' '}</span>)}</code></pre> : <p>Loading source…</p>}
        </div>
      </div>

      <section className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.1fr]" aria-label="About this template">
        <div>
          <h2 className="font-display text-2xl">How it works</h2>
          <p className="mt-3 leading-relaxed text-muted">{t.description}</p>
          <h3 className="mt-6 font-semibold">Try this</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">{t.howTo.map((h) => <li key={h}>{h}</li>)}</ul>
          <h3 className="mt-6 font-semibold">Built with</h3>
          <ul className="mt-2 flex flex-wrap gap-2">{t.tech.map((x) => <li key={x} className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">{x}</li>)}</ul>
        </div>
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between"><h2 className="font-display text-2xl">Use it</h2><button type="button" onClick={() => copy(usage, 'Snippet')} className="text-sm text-amber hover:text-paper">Copy</button></div>
            <p className="mt-2 text-sm text-muted">{t.deps.length ? `Install ${t.deps.join(', ')} first (npm i ${t.deps.join(' ')}). ` : 'No packages needed. '}Fonts fall back to Georgia and system sans if you do not load Fraunces, Manrope and JetBrains Mono.</p>
            <pre className="mt-3 overflow-x-auto rounded-xl border border-line bg-ink-2 p-4 font-mono text-[12.5px] leading-6"><code>{usage}</code></pre>
          </div>
          <div>
            <div className="flex items-center justify-between"><h3 className="font-display text-xl">In React</h3><button type="button" onClick={() => copy(react, 'React snippet')} className="text-sm text-amber hover:text-paper">Copy</button></div>
            <pre className="mt-3 overflow-x-auto rounded-xl border border-line bg-ink-2 p-4 font-mono text-[12.5px] leading-6"><code>{react}</code></pre>
          </div>
        </div>
      </section>

      <nav aria-label="More templates" className="mt-16 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
        <Link to={`/t/${prev.slug}`} className="rounded-2xl border border-line p-5 hover:border-amber"><span className="font-mono text-xs uppercase tracking-wider text-muted">← Previous</span><span className="mt-1 block font-display text-2xl">{prev.name}</span></Link>
        <Link to={`/t/${next.slug}`} className="rounded-2xl border border-line p-5 text-right hover:border-amber"><span className="font-mono text-xs uppercase tracking-wider text-muted">Next →</span><span className="mt-1 block font-display text-2xl">{next.name}</span></Link>
      </nav>
    </div>
  )
}
