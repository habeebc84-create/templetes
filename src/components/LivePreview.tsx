import { useEffect, useRef, useState } from 'react'
import type { TemplateMeta, Mounted } from '../templates/registry'

type Props = { template: TemplateMeta; running: boolean; preview: boolean; reducedMotion: boolean; restartKey?: number; className?: string }

/** Mounts a template into a sized box while `running` is true and tears it down afterwards. */
export function LivePreview({ template, running, preview, reducedMotion, restartKey = 0, className = '' }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')

  useEffect(() => {
    if (!running || !host.current) return
    let handle: Mounted | null = null
    let cancelled = false
    setState('loading')
    template
      .load()
      .then((mod) => {
        if (cancelled || !host.current) return
        handle = mod.mount(host.current, { preview, reducedMotion })
        setState('ready')
      })
      .catch(() => { if (!cancelled) setState('error') })
    return () => {
      cancelled = true
      handle?.destroy()
      setState('idle')
    }
  }, [running, preview, reducedMotion, template, restartKey])

  return (
    <div className={`absolute inset-0 ${className}`}>
      <div ref={host} className="absolute inset-0" />
      {running && state === 'loading' && (
        <div className="absolute inset-0 grid place-items-center font-mono text-xs tracking-widest text-paper/70" aria-hidden="true">LOADING…</div>
      )}
      {state === 'error' && (
        <div role="alert" className="absolute inset-0 grid place-items-center bg-ink/80 p-6 text-center text-sm">This demo could not start in your browser (it may need WebGL).</div>
      )}
    </div>
  )
}
