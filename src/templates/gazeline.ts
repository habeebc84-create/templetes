/**
 * Gazeline — cursor-follow hero (Frameloom, MIT).
 * A soft clay character watches your pointer; the two halves of the headline
 * trade weight depending on which side it is looking at.
 *
 * Usage: import { mount } from './gazeline'; const t = mount(el, { preview: false, reducedMotion: false }); t.destroy();
 * No dependencies. The container should have a size (e.g. width 100%, height 100vh).
 */
export type MountOptions = { preview: boolean; reducedMotion: boolean }
export type Mounted = { destroy(): void }

const CSS = `
.gz{position:absolute;inset:0;overflow:hidden;background:radial-gradient(120% 90% at 50% 110%,#f7c9a4 0%,#efb08a 30%,#2a1d2e 78%);color:#fff7ee;font-family:"Fraunces Variable",Fraunces,Georgia,serif;display:grid;place-items:center;cursor:default;user-select:none}
.gz-nav{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:clamp(12px,3vw,28px);font:600 13px/1 "Manrope Variable",system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;opacity:.85}
.gz-nav b{font-weight:800}
.gz-pill{border:1px solid #fff7ee66;border-radius:999px;padding:8px 14px}
.gz-head{position:absolute;top:16%;left:0;right:0;display:flex;justify-content:center;gap:.25em;font-size:clamp(40px,11vw,168px);line-height:.9;letter-spacing:-.03em;pointer-events:none}
.gz-head span{transition:font-variation-settings .35s ease, opacity .35s ease;font-variation-settings:"wght" 400,"opsz" 144}
.gz-svg{position:absolute;bottom:-6%;width:min(62vmin,560px);height:auto;filter:drop-shadow(0 30px 40px #2a1d2e66)}
.gz-sub{position:absolute;bottom:clamp(14px,4vw,36px);left:clamp(14px,4vw,36px);max-width:30ch;font:500 clamp(12px,1.4vw,15px)/1.5 "Manrope Variable",system-ui,sans-serif;color:#fff7eecc}
.gz-cta{position:absolute;bottom:clamp(14px,4vw,36px);right:clamp(14px,4vw,36px);font:700 14px/1 "Manrope Variable",system-ui,sans-serif;background:#fff7ee;color:#2a1d2e;border:0;border-radius:999px;padding:14px 20px;cursor:pointer}
.gz-cta:focus-visible{outline:3px solid #2a1d2e;outline-offset:3px}
`

export function mount(el: HTMLElement, opts: MountOptions): Mounted {
  const uid = Math.random().toString(36).slice(2, 8)
  const root = document.createElement('div')
  root.className = 'gz'
  root.innerHTML = `
  <style>${CSS}</style>
  <div class="gz-nav"><b>Pebble&nbsp;Studio</b><span class="gz-pill">Characters · Motion</span></div>
  <h2 class="gz-head" aria-label="Look here"><span data-l>Look</span><span data-r>here.</span></h2>
  <svg class="gz-svg" viewBox="0 0 400 400" aria-hidden="true">
    <defs>
      <radialGradient id="gzBody${uid}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffe3cc"/><stop offset=".6" stop-color="#f19a74"/><stop offset="1" stop-color="#b9583f"/></radialGradient>
      <radialGradient id="gzCheek${uid}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ff6f6f" stop-opacity=".55"/><stop offset="1" stop-color="#ff6f6f" stop-opacity="0"/></radialGradient>
    </defs>
    <g data-head>
      <path d="M200 40c95 0 160 70 160 175s-60 185-160 185S40 320 40 215 105 40 200 40Z" fill="url(#gzBody${uid})"/>
      <g data-face>
        <ellipse cx="150" cy="200" rx="34" ry="40" fill="#fff9f2"/>
        <ellipse cx="250" cy="200" rx="34" ry="40" fill="#fff9f2"/>
        <circle data-pupil cx="150" cy="200" r="15" fill="#2a1d2e"/>
        <circle data-pupil cx="250" cy="200" r="15" fill="#2a1d2e"/>
        <rect data-lid x="110" y="150" width="80" height="0" fill="#e58a66"/>
        <rect data-lid x="210" y="150" width="80" height="0" fill="#e58a66"/>
        <circle cx="118" cy="262" r="26" fill="url(#gzCheek${uid})"/>
        <circle cx="282" cy="262" r="26" fill="url(#gzCheek${uid})"/>
        <path data-mouth d="M180 275q20 14 40 0" stroke="#2a1d2e" stroke-width="7" stroke-linecap="round" fill="none"/>
      </g>
    </g>
  </svg>
  <p class="gz-sub">An independent character studio. We design faces that notice you back.</p>
  <button class="gz-cta" type="button">See the cast</button>`
  el.appendChild(root)

  const head = root.querySelector<SVGGElement>('[data-head]')!
  const face = root.querySelector<SVGGElement>('[data-face]')!
  const pupils = Array.from(root.querySelectorAll<SVGCircleElement>('[data-pupil]'))
  const lids = Array.from(root.querySelectorAll<SVGRectElement>('[data-lid]'))
  const mouth = root.querySelector<SVGPathElement>('[data-mouth]')!
  const left = root.querySelector<HTMLSpanElement>('[data-l]')!
  const right = root.querySelector<HTMLSpanElement>('[data-r]')!
  const cta = root.querySelector<HTMLButtonElement>('.gz-cta')!

  let tx = 0, ty = 0 // target -1..1
  let x = 0, y = 0
  let raf = 0
  let blink = 0
  let nextBlink = 1.5
  let surprised = 0
  const t0 = performance.now()

  const onMove = (e: PointerEvent) => {
    const r = root.getBoundingClientRect()
    tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1))
    ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1))
  }
  const onDown = () => { surprised = 1 }
  const onCta = () => { surprised = 1 }

  function render(dt: number, time: number) {
    const k = 1 - Math.pow(0.001, dt) // frame-rate independent ease
    x += (tx - x) * k
    y += (ty - y) * k
    head.setAttribute('transform', `rotate(${x * 6} 200 300) translate(${x * 10} ${y * 6})`)
    face.setAttribute('transform', `translate(${x * 22} ${y * 14})`)
    pupils.forEach((p, i) => {
      const cx = (i === 0 ? 150 : 250) + x * 14
      p.setAttribute('cx', cx.toFixed(2))
      p.setAttribute('cy', (200 + y * 16).toFixed(2))
      p.setAttribute('r', (15 + surprised * 4).toFixed(2))
    })
    // blink
    nextBlink -= dt
    if (nextBlink <= 0) { blink = 1; nextBlink = 2 + Math.random() * 3 }
    blink = Math.max(0, blink - dt * 6)
    const lidH = Math.sin(Math.min(1, blink) * Math.PI) * 92
    lids.forEach((l) => l.setAttribute('height', lidH.toFixed(1)))
    surprised = Math.max(0, surprised - dt * 1.5)
    mouth.setAttribute('d', surprised > 0.05 ? `M188 272q12 ${-10 - surprised * 10} 24 0q-12 ${12 + surprised * 8} -24 0` : `M180 275q20 ${14 - Math.abs(x) * 6} 40 0`)
    // headline weight swap
    const wl = 300 + Math.max(0, -x) * 600
    const wr = 300 + Math.max(0, x) * 600
    left.style.fontVariationSettings = `"wght" ${wl.toFixed(0)},"opsz" 144`
    right.style.fontVariationSettings = `"wght" ${wr.toFixed(0)},"opsz" 144`
    left.style.opacity = String(0.55 + Math.max(0, -x) * 0.45 + 0.1)
    right.style.opacity = String(0.55 + Math.max(0, x) * 0.45 + 0.1)
    void time
  }

  let last = performance.now()
  function loop(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const time = (now - t0) / 1000
    if (opts.preview) { tx = Math.sin(time * 0.9) * 0.9; ty = Math.sin(time * 1.3) * 0.5 }
    render(dt, time)
    raf = requestAnimationFrame(loop)
  }

  if (opts.reducedMotion) {
    tx = x = 0.4; ty = y = -0.1
    render(0, 0)
  } else {
    if (!opts.preview) {
      root.addEventListener('pointermove', onMove)
      root.addEventListener('pointerdown', onDown)
    }
    raf = requestAnimationFrame(loop)
  }
  cta.addEventListener('click', onCta)

  return {
    destroy() {
      cancelAnimationFrame(raf)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerdown', onDown)
      cta.removeEventListener('click', onCta)
      root.remove()
    },
  }
}
