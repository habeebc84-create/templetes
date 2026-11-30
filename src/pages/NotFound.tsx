import { useEffect } from 'react'
import { Link } from 'react-router-dom'

export function NotFound() {
  useEffect(() => { document.title = 'Not found · Frameloom' }, [])
  return (
    <div className="mx-auto max-w-3xl px-4 py-28 text-center">
      <p className="font-mono text-xs uppercase tracking-widest text-amber">404</p>
      <h1 className="mt-4 font-display text-5xl font-light">This frame is empty.</h1>
      <p className="mt-4 text-muted">That page or template does not exist.</p>
      <Link to="/" className="mt-8 inline-block rounded-full bg-amber px-6 py-3 text-sm font-bold text-ink hover:bg-paper">Back to the gallery</Link>
    </div>
  )
}
