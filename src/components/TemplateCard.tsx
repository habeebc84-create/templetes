import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { TemplateMeta } from '../templates/registry'
import { LivePreview } from './LivePreview'
import { isCoarsePointer } from '../lib/useReducedMotion'
import { getActive, release, setActive, subscribeActive } from '../lib/activePreview'

type Props = { template: TemplateMeta; index: number; reducedMotion: boolean }

export function TemplateCard({ template, index, reducedMotion }: Props) {
  const id = useId()
  const ref = useRef<HTMLElement>(null)
  const [active, setLocal] = useState(false)
  const timer = useRef<number>(0)

  useEffect(() => subscribeActive((a) => setLocal(a === id)), [id])
  useEffect(() => () => release(id), [id])

  // touch screens have no hover: play the card that is mostly on screen
  useEffect(() => {
    if (reducedMotion || !isCoarsePointer() || !ref.current) return
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.7) setActive(id)
      else if (getActive() === id) release(id)
    }, { threshold: [0, 0.7, 1] })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [id, reducedMotion])

  const start = () => {
    if (reducedMotion) return
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setActive(id), 120)
  }
  const stop = () => { window.clearTimeout(timer.current); release(id) }

  return (
    <article ref={ref} className="card group" onPointerEnter={start} onPointerLeave={stop} onFocus={start} onBlur={stop}>
      <Link to={`/t/${template.slug}`} className="block rounded-2xl" aria-label={`${template.name} — ${template.category}. ${template.tagline}`}>
        <div className="card-frame relative aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-ink-2">
          <div className="absolute inset-0" style={{ background: template.poster }} aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" aria-hidden="true" />
          {!active && (
            <span className="absolute bottom-3 left-4 font-display text-3xl font-semibold tracking-tight text-paper drop-shadow sm:text-4xl" aria-hidden="true">{template.name}</span>
          )}
          <div aria-hidden="true" inert className="pointer-events-none absolute inset-0">
            <LivePreview template={template} running={active} preview reducedMotion={reducedMotion} />
          </div>
          <span className="absolute right-3 top-3 rounded-full bg-ink/70 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-amber backdrop-blur" aria-hidden="true">Free</span>
          {!reducedMotion && !active && (
            <span className="absolute left-3 top-3 rounded-full bg-ink/60 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-paper/80 backdrop-blur" aria-hidden="true">{isCoarsePointer() ? 'Scroll to play' : 'Hover to play'}</span>
          )}
        </div>
      </Link>
      <div className="mt-3 flex items-start justify-between gap-4 px-1">
        <div>
          <h3 className="font-display text-xl font-medium">
            <Link to={`/t/${template.slug}`} className="hover:text-amber">{template.name}</Link>
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">{template.tagline}</p>
        </div>
        <div className="shrink-0 text-right font-mono text-[11px] uppercase tracking-wider text-muted">
          <div>{String(index + 1).padStart(2, '0')}</div>
          <div className="mt-1 text-paper/80">{template.category}</div>
        </div>
      </div>
    </article>
  )
}
