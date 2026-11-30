import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import { useReducedMotion } from '../lib/useReducedMotion'

const REPO = 'https://github.com/habeebc84-create/templetes'

export function Layout() {
  const reduced = useReducedMotion()
  const { pathname } = useLocation()

  useEffect(() => {
    if (reduced) return
    // smooth page scroll; template demos keep their own native scrolling
    const lenis = new Lenis({ lerp: 0.12, prevent: (node) => !!(node as HTMLElement).closest?.('[data-native-scroll]') })
    let raf = 0
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); lenis.destroy() }
  }, [reduced])

  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  const nav = ({ isActive }: { isActive: boolean }) => `rounded-full px-3.5 py-2 text-sm transition-colors ${isActive ? 'text-paper' : 'text-muted hover:text-paper'}`

  return (
    <div className="grain min-h-screen overflow-x-clip">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-amber focus:px-4 focus:py-2 focus:text-ink">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-line/60 bg-ink/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" aria-label="Frameloom home">
            <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#1d1a15" /><path d="M8 9h16M8 16h11M8 23h6" stroke="#f2a65a" strokeWidth="3" strokeLinecap="round" /></svg>
            <span className="font-display text-lg font-semibold tracking-tight">Frameloom</span>
          </Link>
          <nav aria-label="Main" className="flex items-center gap-1">
            <NavLink to="/" end className={nav}>Templates</NavLink>
            <NavLink to="/about" className={nav}>About</NavLink>
            <a href={REPO} className="ml-1 rounded-full border border-line-strong px-3.5 py-2 text-sm text-paper hover:border-amber" rel="noopener noreferrer" target="_blank">GitHub<span className="sr-only"> (opens in a new tab)</span></a>
          </nav>
        </div>
      </header>
      <main id="main"><Outlet /></main>
      <footer className="mt-24 border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Frameloom — original, open-source hero templates. Code under the MIT licence.</p>
          <p className="font-mono text-xs">No tracking · no sign-up · nothing for sale</p>
        </div>
      </footer>
    </div>
  )
}
