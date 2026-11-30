/**
 * Driftline — scroll-driven landing page (Frameloom, MIT).
 * A pinned dusk-to-night valley: scroll and the hills slide at different
 * speeds, the moon climbs, a lit sleeper train crosses the frame and the
 * headline reveals word by word. Ends on a booking strip.
 *
 * Usage: import { mount } from './driftline'; const t = mount(el, { preview: false, reducedMotion: false }); t.destroy();
 * No dependencies. The template scrolls inside its own container, so it also works embedded.
 */
export type MountOptions = { preview: boolean; reducedMotion: boolean }
export type Mounted = { destroy(): void }

const CSS = `
.dl{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;background:#120e1f;color:#fdf3e1;font-family:"Manrope Variable",system-ui,sans-serif;scrollbar-width:thin}
.dl-pin{position:relative;height:320%}
.dl-stage{position:sticky;top:0;height:100%;min-height:320px;overflow:hidden}
.dl-wrap{position:absolute;inset:0}
.dl-sky{position:absolute;inset:0}
.dl-moon{position:absolute;left:68%;width:clamp(40px,9vw,110px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fffaf0,#f6dca6 60%,#e6b86a);box-shadow:0 0 80px 20px #f6dca633}
.dl-layer{position:absolute;left:-5%;width:110%;bottom:0;will-change:transform}
.dl-train{position:absolute;bottom:21%;height:clamp(10px,1.6vw,18px);width:clamp(260px,55vw,720px);display:flex;gap:4px;will-change:transform}
.dl-car{flex:1;background:#1c1530;border-radius:3px;display:flex;gap:3px;padding:3px 5px}
.dl-car i{flex:1;background:#ffd27a;border-radius:1px;box-shadow:0 0 8px #ffd27aaa}
.dl-h{position:absolute;left:0;right:0;top:14%;text-align:center;margin:0;font-family:"Fraunces Variable",Georgia,serif;font-weight:400;font-size:clamp(34px,8vw,120px);line-height:.95;letter-spacing:-.02em;padding:0 4%}
.dl-h span{display:inline-block;opacity:0;transform:translateY(.4em);transition:opacity .5s ease,transform .5s ease}
.dl-h span.on{opacity:1;transform:none}
.dl-top{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;padding:clamp(12px,3vw,28px);font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;z-index:2}
.dl-hint{position:absolute;bottom:4%;left:50%;transform:translateX(-50%);font:600 12px/1 "JetBrains Mono",monospace;letter-spacing:.1em;opacity:.7}
.dl-after{position:relative;background:#0c0916;padding:clamp(28px,6vw,80px) clamp(16px,5vw,64px);display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr))}
.dl-after h3{font-family:"Fraunces Variable",Georgia,serif;font-weight:500;font-size:clamp(22px,3vw,36px);margin:0 0 6px}
.dl-after p{margin:0;color:#fdf3e1bb;line-height:1.5;font-size:15px}
.dl-book{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;border-top:1px solid #fdf3e133;padding-top:24px}
.dl-book button{font:800 14px/1 "Manrope Variable",system-ui,sans-serif;background:#ffd27a;color:#120e1f;border:0;border-radius:999px;padding:14px 22px;cursor:pointer}
.dl-book button:focus-visible{outline:3px solid #fdf3e1;outline-offset:3px}
`

const HILLS = [
  { fill: '#3b2a55', d: 'M0 120 C120 60 220 90 320 50 S520 40 640 80 S860 30 1000 70 L1000 200 L0 200Z', speed: 0.15, h: 46 },
  { fill: '#2a1d40', d: 'M0 140 C140 90 260 130 380 100 S600 70 720 110 S900 90 1000 120 L1000 200 L0 200Z', speed: 0.35, h: 38 },
  { fill: '#170f28', d: 'M0 160 C160 130 300 170 460 140 S700 120 820 150 S940 140 1000 150 L1000 200 L0 200Z', speed: 0.7, h: 26 },
]

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const mix = (c1: number[], c2: number[], t: number) => `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(',')})`

export function mount(el: HTMLElement, opts: MountOptions): Mounted {
  const root = document.createElement('div')
  root.className = 'dl'
  root.tabIndex = 0
  root.setAttribute('aria-label', 'Driftline landing page, scroll to travel')
  const words = 'Fall asleep in one city.'.split(' ')
  root.innerHTML = `<style>${CSS}</style>
  <div class="dl-pin"><div class="dl-stage"><div class="dl-wrap">
    <div class="dl-sky" data-sky></div>
    <div class="dl-moon" data-moon aria-hidden="true"></div>
    ${HILLS.map((h, i) => `<svg class="dl-layer" data-hill="${i}" style="height:${h.h}%" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true"><path d="${h.d}" fill="${h.fill}"/></svg>`).join('')}
    <div class="dl-train" data-train aria-hidden="true">${'<div class="dl-car"><i></i><i></i><i></i><i></i></div>'.repeat(7)}</div>
    <div class="dl-top"><span>Driftline</span><span>Night trains · Europe</span></div>
    <h2 class="dl-h" data-h>${words.map((w) => `<span>${w}</span>`).join(' ')}<br/><span>Wake</span> <span>in</span> <span>another.</span></h2>
    <p class="dl-hint" data-hint>SCROLL ↓</p>
  </div></div></div>
  <section class="dl-after">
    <div><h3>11 routes</h3><p>Sleeper cabins from Lisbon to Vienna, leaving after dinner and arriving before coffee.</p></div>
    <div><h3>Real beds</h3><p>Linen, a window that opens and a door that locks. No reclining seat pretending to be a bed.</p></div>
    <div><h3>CO₂ ÷ 6</h3><p>Roughly a sixth of the same trip by plane, by our own route-by-route estimate.</p></div>
    <div class="dl-book"><span>Spring timetable opens soon.</span><button type="button">Get the timetable</button></div>
  </section>`
  el.appendChild(root)

  const sky = root.querySelector<HTMLElement>('[data-sky]')!
  const moon = root.querySelector<HTMLElement>('[data-moon]')!
  const hills = Array.from(root.querySelectorAll<SVGSVGElement>('[data-hill]'))
  const train = root.querySelector<HTMLElement>('[data-train]')!
  const spans = Array.from(root.querySelectorAll<HTMLSpanElement>('[data-h] span'))
  const hint = root.querySelector<HTMLElement>('[data-hint]')!
  const stage = root.querySelector<HTMLElement>('.dl-stage')!

  const fixStage = () => { stage.style.height = `${root.clientHeight}px` }
  const ro = new ResizeObserver(() => { fixStage(); apply(progress()) })

  const progress = () => {
    const pin = root.querySelector<HTMLElement>('.dl-pin')!
    const max = pin.offsetHeight - root.clientHeight
    return max > 0 ? Math.min(1, Math.max(0, root.scrollTop / max)) : 0
  }

  const dusk = [[255, 170, 120], [120, 70, 140]]
  const night = [[40, 30, 80], [14, 10, 28]]
  const apply = (p: number) => {
    sky.style.background = `linear-gradient(to bottom, ${mix(dusk[1], night[1], p)} 0%, ${mix(dusk[0], night[0], p)} 75%)`
    moon.style.top = `${lerp(62, 12, p)}%`
    moon.style.opacity = String(lerp(0.3, 1, Math.min(1, p * 1.6)))
    hills.forEach((h, i) => { h.style.transform = `translate3d(${-p * HILLS[i].speed * 8}%, ${p * HILLS[i].speed * 10}%, 0)` })
    train.style.transform = `translateX(${lerp(-110, 190, p) * (root.clientWidth / 100)}px)`
    const shown = Math.floor(p * (spans.length + 2) * 1.4)
    spans.forEach((s, i) => s.classList.toggle('on', opts.reducedMotion || i < shown))
    hint.style.opacity = String(Math.max(0, 0.7 - p * 3))
  }

  let raf = 0
  let target = 0
  let cur = 0
  const onScroll = () => { target = progress() }
  const t0 = performance.now()
  const loop = (now: number) => {
    if (opts.preview) {
      const t = (now - t0) / 1000
      cur = (Math.sin(t * 0.7 - Math.PI / 2) + 1) / 2
    } else {
      cur += (target - cur) * 0.14
    }
    apply(cur)
    raf = requestAnimationFrame(loop)
  }

  fixStage()
  ro.observe(root)
  if (opts.reducedMotion) {
    apply(0.55)
    root.addEventListener('scroll', () => apply(0.55), { passive: true })
  } else {
    root.addEventListener('scroll', onScroll, { passive: true })
    raf = requestAnimationFrame(loop)
  }
  if (opts.preview) root.style.overflowY = 'hidden'

  return {
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      root.removeEventListener('scroll', onScroll)
      root.remove()
    },
  }
}
