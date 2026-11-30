/**
 * Orbitcan — Three.js 3D product hero (Frameloom, MIT).
 * A drink can modelled in code (LatheGeometry + a canvas-drawn label) floats
 * among rising bubbles. Drag to spin it, pick a flavour to repaint the scene.
 *
 * Usage: import { mount } from './orbitcan'; const t = mount(el, { preview: false, reducedMotion: false }); t.destroy();
 * Dependency: three (npm i three).
 */
import * as THREE from 'three'

export type MountOptions = { preview: boolean; reducedMotion: boolean }
export type Mounted = { destroy(): void }

type Flavour = { name: string; note: string; body: string; ink: string; bg: string }
const FLAVOURS: Flavour[] = [
  { name: 'Yuzu', note: 'sharp citrus · 0 sugar', body: '#f4d35e', ink: '#1d3b2a', bg: '#203a2c' },
  { name: 'Hibiscus', note: 'tart flower · 0 sugar', body: '#e4576e', ink: '#fff1e6', bg: '#3a1420' },
  { name: 'Matcha', note: 'grassy & round · 0 sugar', body: '#8fbf6a', ink: '#14210f', bg: '#16231a' },
]

const CSS = `
.oc{position:absolute;inset:0;overflow:hidden;color:#fff8ec;font-family:"Manrope Variable",system-ui,sans-serif;transition:background-color .6s ease}
.oc canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab}
.oc canvas:active{cursor:grabbing}
.oc-ui{position:absolute;inset:0;pointer-events:none;padding:clamp(14px,3.5vw,40px);display:flex;flex-direction:column;justify-content:space-between}
.oc-top{display:flex;justify-content:space-between;font-weight:800;letter-spacing:.06em;text-transform:uppercase;font-size:13px}
.oc-h{margin:0;font-family:"Fraunces Variable",Georgia,serif;font-weight:800;font-size:clamp(42px,10vw,150px);line-height:.85;letter-spacing:-.04em;max-width:6ch}
.oc-note{margin:.4em 0 0;font-size:clamp(12px,1.4vw,16px);opacity:.8}
.oc-pick{display:flex;gap:8px;flex-wrap:wrap;pointer-events:auto}
.oc-pick button{font:700 13px/1 "Manrope Variable",system-ui,sans-serif;border-radius:999px;padding:11px 16px;border:1.5px solid currentColor;background:transparent;color:inherit;cursor:pointer}
.oc-pick button[aria-pressed="true"]{background:#fff8ec;color:#111;border-color:#fff8ec}
.oc-pick button:focus-visible{outline:3px solid #fff8ec;outline-offset:3px}
`

function labelTexture(f: Flavour): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 1024; c.height = 512
  const g = c.getContext('2d')!
  g.fillStyle = f.body; g.fillRect(0, 0, 1024, 512)
  // soft stripes
  g.globalAlpha = 0.12; g.fillStyle = f.ink
  for (let i = 0; i < 12; i++) g.fillRect(i * 90, 0, 30, 512)
  g.globalAlpha = 1
  g.fillStyle = f.ink
  g.font = '800 150px Georgia, serif'
  g.textAlign = 'center'; g.textBaseline = 'middle'
  g.fillText(f.name.toUpperCase(), 512, 230)
  g.font = '700 36px system-ui, sans-serif'
  g.fillText('KILN SODA  ·  330 ML', 512, 360)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

export function mount(el: HTMLElement, opts: MountOptions): Mounted {
  const root = document.createElement('div')
  root.className = 'oc'
  root.innerHTML = `<style>${CSS}</style><canvas aria-label="3D drink can. Drag to spin." role="img"></canvas>
  <div class="oc-ui">
    <div class="oc-top"><span>Kiln Soda</span><span>Spring batch</span></div>
    <div><h2 class="oc-h" data-h>Yuzu</h2><p class="oc-note" data-n></p></div>
    <div class="oc-pick" role="group" aria-label="Choose flavour"></div>
  </div>`
  el.appendChild(root)
  const canvas = root.querySelector('canvas')!
  const h = root.querySelector<HTMLElement>('[data-h]')!
  const note = root.querySelector<HTMLElement>('[data-n]')!
  const pick = root.querySelector<HTMLElement>('.oc-pick')!

  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  } catch {
    root.style.background = FLAVOURS[0].bg
    return { destroy() { root.remove() } }
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
  camera.position.set(0, 0.2, 9)

  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x202830, 1.4))
  const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(4, 5, 6); scene.add(key)
  const rim = new THREE.DirectionalLight(0xffe0b0, 2.2); rim.position.set(-5, 2, -4); scene.add(rim)

  // can profile (radius, height)
  const pts: THREE.Vector2[] = []
  const prof: [number, number][] = [[0, -1.6], [0.78, -1.6], [0.92, -1.45], [0.95, -1.3], [0.95, 1.25], [0.86, 1.48], [0.8, 1.55], [0.82, 1.62], [0, 1.62]]
  for (const [r, y] of prof) pts.push(new THREE.Vector2(r, y))
  const shellGeo = new THREE.LatheGeometry(pts, 96)
  const metal = new THREE.MeshStandardMaterial({ color: 0xd9dde2, metalness: 1, roughness: 0.28 })
  const can = new THREE.Group()
  can.add(new THREE.Mesh(shellGeo, metal))
  const labelGeo = new THREE.CylinderGeometry(0.955, 0.955, 2.5, 96, 1, true)
  let tex = labelTexture(FLAVOURS[0])
  const labelMat = new THREE.MeshStandardMaterial({ map: tex, metalness: 0.35, roughness: 0.35 })
  const label = new THREE.Mesh(labelGeo, labelMat)
  can.add(label)
  const tab = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 24), metal)
  tab.rotation.x = Math.PI / 2; tab.position.set(0.18, 1.64, 0); can.add(tab)
  can.rotation.z = -0.18
  scene.add(can)

  // bubbles
  const N = 140
  const bubGeo = new THREE.SphereGeometry(1, 12, 10)
  const bubMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0 })
  const bubbles = new THREE.InstancedMesh(bubGeo, bubMat, N)
  const seeds = Array.from({ length: N }, () => ({ x: (Math.random() - 0.5) * 9, y: (Math.random() - 0.5) * 7, z: (Math.random() - 0.5) * 4 - 1, s: 0.03 + Math.random() * 0.09, v: 0.3 + Math.random() * 0.8 }))
  const m4 = new THREE.Matrix4()
  scene.add(bubbles)

  let current = 0
  const bgCol = new THREE.Color(FLAVOURS[0].bg)
  const targetBg = new THREE.Color(FLAVOURS[0].bg)
  const setFlavour = (i: number) => {
    current = i
    const f = FLAVOURS[i]
    tex.dispose(); tex = labelTexture(f); labelMat.map = tex; labelMat.needsUpdate = true
    targetBg.set(f.bg)
    h.textContent = f.name
    note.textContent = f.note
    pick.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)))
    spinV += 9
    if (opts.reducedMotion) { bgCol.copy(targetBg); frame(0, 0) }
  }
  FLAVOURS.forEach((f, i) => {
    const b = document.createElement('button')
    b.type = 'button'; b.textContent = f.name; b.setAttribute('aria-pressed', String(i === 0))
    b.addEventListener('click', () => setFlavour(i))
    pick.appendChild(b)
  })
  note.textContent = FLAVOURS[0].note

  // drag to spin
  let dragging = false, lastX = 0, spinV = 0, rotY = 0
  const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId) }
  const move = (e: PointerEvent) => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; spinV = dx * 0.6 }
  const up = () => { dragging = false }
  if (!opts.preview && !opts.reducedMotion) {
    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)
  }

  const resize = () => {
    const w = root.clientWidth || 1, hh = root.clientHeight || 1
    renderer.setSize(w, hh, false)
    camera.aspect = w / hh
    // keep the can large on wide screens and centred on narrow ones
    can.position.x = w > hh * 1.1 ? 1.6 : 0
    can.scale.setScalar(w > hh * 1.1 ? 1 : 0.8)
    camera.updateProjectionMatrix()
    if (opts.reducedMotion) frame(0, 0)
  }
  const ro = new ResizeObserver(resize)
  ro.observe(root)

  const frame = (time: number, dt: number) => {
    spinV *= Math.pow(0.08, dt)
    rotY += (0.35 + spinV) * dt
    can.rotation.y = rotY
    can.position.y = Math.sin(time * 1.1) * 0.12
    for (let i = 0; i < N; i++) {
      const s = seeds[i]
      s.y += s.v * dt * (1 + Math.abs(spinV) * 0.05)
      if (s.y > 3.8) s.y = -3.8
      m4.makeScale(s.s, s.s, s.s).setPosition(s.x + Math.sin(time + i) * 0.05, s.y, s.z)
      bubbles.setMatrixAt(i, m4)
    }
    bubbles.instanceMatrix.needsUpdate = true
    bgCol.lerp(targetBg, 1 - Math.pow(0.02, dt || 1))
    root.style.backgroundColor = `#${bgCol.getHexString()}`
    renderer.render(scene, camera)
  }

  let raf = 0
  const t0 = performance.now(); let last = t0; let auto = 0
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    const time = (now - t0) / 1000
    if (opts.preview) { auto += dt; if (auto > 2.6) { auto = 0; setFlavour((current + 1) % FLAVOURS.length) } }
    frame(time, dt)
    raf = requestAnimationFrame(loop)
  }
  resize()
  if (opts.reducedMotion) { rotY = 0.6; spinV = 0; frame(0, 0) } else raf = requestAnimationFrame(loop)

  return {
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      shellGeo.dispose(); labelGeo.dispose(); bubGeo.dispose(); tab.geometry.dispose()
      metal.dispose(); labelMat.dispose(); bubMat.dispose(); tex.dispose()
      renderer.dispose(); renderer.forceContextLoss()
      root.remove()
    },
  }
}
