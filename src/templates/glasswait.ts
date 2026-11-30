/**
 * Glasswait — liquid-glass waitlist hero (Frameloom, MIT).
 * Slow aurora orbs drift behind a frosted pill. Press it and the pill
 * stretches into an email field; a valid address bursts into sparks.
 * Demo only: the address is checked in the browser and never sent anywhere.
 *
 * Usage: import { mount } from './glasswait'; const t = mount(el, { preview: false, reducedMotion: false }); t.destroy();
 * No dependencies (2D canvas + CSS backdrop-filter).
 */
export type MountOptions = { preview: boolean; reducedMotion: boolean }
export type Mounted = { destroy(): void }

const CSS = `
.gw{position:absolute;inset:0;overflow:hidden;background:#0a0d1c;color:#eef1ff;font-family:"Manrope Variable",system-ui,sans-serif;display:grid;place-items:center;text-align:center}
.gw canvas{position:absolute;inset:0;width:100%;height:100%}
.gw-c{position:relative;display:flex;flex-direction:column;align-items:center;gap:clamp(14px,2.5vw,26px);padding:0 6%}
.gw-tag{font:600 12px/1 "JetBrains Mono",monospace;letter-spacing:.12em;text-transform:uppercase;padding:8px 12px;border-radius:999px;background:#ffffff12;border:1px solid #ffffff26}
.gw-h{margin:0;font-family:"Fraunces Variable",Georgia,serif;font-weight:300;font-size:clamp(36px,8vw,110px);line-height:.95;letter-spacing:-.025em}
.gw-h i{font-weight:600}
.gw-p{margin:0;max-width:40ch;color:#eef1ffc0;font-size:clamp(13px,1.5vw,17px);line-height:1.5}
.gw-pill{position:relative;height:58px;width:220px;border-radius:999px;background:linear-gradient(180deg,#ffffff2e,#ffffff0d);border:1px solid #ffffff45;box-shadow:inset 0 1px 0 #ffffff66,inset 0 -8px 20px #ffffff0d,0 20px 50px #0007;-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);transition:width .55s cubic-bezier(.2,.9,.25,1.15);overflow:hidden}
.gw-pill.open{width:min(440px,86vw)}
.gw-pill button,.gw-pill input{font:700 15px/1 "Manrope Variable",system-ui,sans-serif;color:#eef1ff;background:transparent;border:0}
.gw-open{position:absolute;inset:0;cursor:pointer;border-radius:999px}
.gw-open:focus-visible,.gw-go:focus-visible,.gw-pill input:focus-visible{outline:3px solid #b9c4ff;outline-offset:2px}
.gw-row{position:absolute;inset:6px;display:flex;gap:6px;opacity:0;pointer-events:none;transition:opacity .25s ease .2s}
.gw-pill.open .gw-row{opacity:1;pointer-events:auto}
.gw-pill.open .gw-open{opacity:0;pointer-events:none}
.gw-row input{flex:1;min-width:0;padding:0 14px;font-weight:500}
.gw-row input::placeholder{color:#eef1ff99}
.gw-go{border-radius:999px!important;background:#eef1ff!important;color:#0a0d1c!important;padding:0 18px;cursor:pointer}
.gw-msg{min-height:1.4em;margin:0;font-size:14px;color:#c9d1ff}
`

type Orb = { x: number; y: number; r: number; vx: number; vy: number; c: string }
type Spark = { x: number; y: number; vx: number; vy: number; life: number; c: string }

export function mount(el: HTMLElement, opts: MountOptions): Mounted {
  const root = document.createElement('div')
  root.className = 'gw'
  root.innerHTML = `<style>${CSS}</style><canvas aria-hidden="true"></canvas>
  <div class="gw-c">
    <span class="gw-tag">Nightjar · private beta</span>
    <h2 class="gw-h">Write down <i>the dream</i><br/>before it leaves.</h2>
    <p class="gw-p">A bedside journal that wakes up when you do. One line, half asleep, kept forever.</p>
    <div class="gw-pill" data-pill>
      <button class="gw-open" type="button" data-open aria-expanded="false">Join the waitlist</button>
      <div class="gw-row">
        <label class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)" for="gw-email">Email address</label>
        <input type="email" autocomplete="email" placeholder="you@example.com" data-input aria-describedby="gw-msg" />
        <button class="gw-go" type="button" data-go>Join</button>
      </div>
    </div>
    <p class="gw-msg" data-msg role="status" aria-live="polite"></p>
  </div>`
  el.appendChild(root)
  const uid = Math.random().toString(36).slice(2, 8)
  const input = root.querySelector<HTMLInputElement>('[data-input]')!
  input.id = `gw-email-${uid}`
  root.querySelector('label')!.setAttribute('for', input.id)
  const msg = root.querySelector<HTMLElement>('[data-msg]')!
  msg.id = `gw-msg-${uid}`
  input.setAttribute('aria-describedby', msg.id)
  const pill = root.querySelector<HTMLElement>('[data-pill]')!
  const open = root.querySelector<HTMLButtonElement>('[data-open]')!
  const go = root.querySelector<HTMLButtonElement>('[data-go]')!
  const canvas = root.querySelector('canvas')!
  const g = canvas.getContext('2d')!

  const orbs: Orb[] = ['#5b6cff', '#b06bff', '#2fd3c4', '#ff7ab6'].map((c, i) => ({ x: 0.2 + i * 0.2, y: 0.3 + (i % 2) * 0.4, r: 0.28 + (i % 3) * 0.06, vx: (Math.random() - 0.5) * 0.04, vy: (Math.random() - 0.5) * 0.04, c }))
  const sparks: Spark[] = []
  let W = 1, H = 1, dpr = 1

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    W = root.clientWidth || 1; H = root.clientHeight || 1
    canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr)
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (opts.reducedMotion) draw(0)
  }
  const draw = (dt: number) => {
    g.globalCompositeOperation = 'source-over'
    g.fillStyle = '#0a0d1c'; g.fillRect(0, 0, W, H)
    g.globalCompositeOperation = 'lighter'
    for (const o of orbs) {
      o.x += o.vx * dt; o.y += o.vy * dt
      if (o.x < 0.05 || o.x > 0.95) o.vx *= -1
      if (o.y < 0.05 || o.y > 0.95) o.vy *= -1
      const R = o.r * Math.max(W, H)
      const grad = g.createRadialGradient(o.x * W, o.y * H, 0, o.x * W, o.y * H, R)
      grad.addColorStop(0, o.c + '88'); grad.addColorStop(1, o.c + '00')
      g.fillStyle = grad; g.fillRect(0, 0, W, H)
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]
      s.life -= dt; if (s.life <= 0) { sparks.splice(i, 1); continue }
      s.vy += 260 * dt; s.x += s.vx * dt; s.y += s.vy * dt
      g.fillStyle = s.c; g.globalAlpha = Math.min(1, s.life * 1.5)
      g.beginPath(); g.arc(s.x, s.y, 2.2, 0, Math.PI * 2); g.fill()
      g.globalAlpha = 1
    }
  }
  const burst = () => {
    if (opts.reducedMotion) return
    const r = pill.getBoundingClientRect(), rr = root.getBoundingClientRect()
    const cx = r.left - rr.left + r.width * 0.8, cy = r.top - rr.top + r.height / 2
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 320
      sparks.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 140, life: 0.8 + Math.random() * 0.7, c: ['#ffffff', '#b9c4ff', '#ff9fd0', '#7ff0e2'][i % 4] })
    }
  }

  const doOpen = () => {
    pill.classList.add('open'); open.setAttribute('aria-expanded', 'true')
    if (!opts.preview) setTimeout(() => input.focus(), opts.reducedMotion ? 0 : 300)
  }
  const submit = () => {
    const v = input.value.trim()
    const ok = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i.test(v) && v.length <= 254
    if (!ok) { msg.textContent = 'That doesn’t look like an email address yet.'; input.setAttribute('aria-invalid', 'true'); return }
    input.removeAttribute('aria-invalid')
    msg.textContent = 'You’re on the list. (Demo: nothing was sent.)'
    burst()
    input.value = ''
  }
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter') submit() }
  open.addEventListener('click', doOpen)
  go.addEventListener('click', submit)
  input.addEventListener('keydown', onKey)

  const ro = new ResizeObserver(resize)
  ro.observe(root)
  resize()

  let raf = 0, last = performance.now(), t = 0, stage = 0
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    if (opts.preview) {
      t += dt
      if (stage === 0 && t > 0.9) { doOpen(); stage = 1 }
      if (stage === 1 && t > 1.9) { input.value = 'dreamer@example.com'; stage = 2 }
      if (stage === 2 && t > 2.6) { submit(); stage = 3 }
      if (stage === 3 && t > 4.2) { pill.classList.remove('open'); msg.textContent = ''; stage = 0; t = 0 }
    }
    draw(dt)
    raf = requestAnimationFrame(loop)
  }
  if (opts.reducedMotion) draw(0)
  else raf = requestAnimationFrame(loop)

  return {
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect()
      open.removeEventListener('click', doOpen); go.removeEventListener('click', submit); input.removeEventListener('keydown', onKey)
      root.remove()
    },
  }
}
