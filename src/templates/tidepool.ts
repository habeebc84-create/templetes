/**
 * Tidepool — Three.js 3D water website hero (Frameloom, MIT).
 * A shader-displaced pool seen at a low angle. Tap or click the water to drop
 * ripples; the lily pads bob on the same wave maths the shader uses.
 *
 * Usage: import { mount } from './tidepool'; const t = mount(el, { preview: false, reducedMotion: false }); t.destroy();
 * Dependency: three (npm i three).
 */
import * as THREE from 'three'

export type MountOptions = { preview: boolean; reducedMotion: boolean }
export type Mounted = { destroy(): void }

const CSS = `
.tp{position:absolute;inset:0;overflow:hidden;background:#061a1f;color:#e8fbf6;font-family:"Manrope Variable",system-ui,sans-serif}
.tp canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair;touch-action:pan-y}
.tp-ui{position:absolute;inset:0;pointer-events:none;padding:clamp(14px,3.5vw,40px);display:flex;flex-direction:column;justify-content:space-between}
.tp-top{display:flex;justify-content:space-between;font-weight:800;font-size:13px;letter-spacing:.08em;text-transform:uppercase}
.tp-h{margin:0;font-family:"Fraunces Variable",Georgia,serif;font-weight:300;font-style:italic;font-size:clamp(38px,8.5vw,128px);line-height:.9;letter-spacing:-.02em;text-shadow:0 4px 40px #061a1f}
.tp-bot{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
.tp-bot p{margin:0;max-width:34ch;line-height:1.5;font-size:clamp(12px,1.3vw,15px);color:#e8fbf6cc}
.tp-bot span{font:600 12px/1 "JetBrains Mono",monospace;letter-spacing:.08em;opacity:.8}
`

const MAX = 8
const VERT = `
uniform float uT; uniform vec4 uDrops[${MAX}];
varying float vH; varying vec3 vW;
float wave(vec2 p){
  float h = sin(p.x*.6+uT*.8)*.08 + sin(p.y*.9-uT*.6)*.06 + sin((p.x+p.y)*1.7+uT*1.3)*.03;
  for(int i=0;i<${MAX};i++){
    vec4 d = uDrops[i]; float age = uT - d.z; if(d.w<=0. || age<0.) continue;
    float r = length(p-d.xy); float front = age*3.2;
    h += sin((r-front)*5.)*exp(-abs(r-front)*1.4)*exp(-age*.7)*.35*d.w;
  }
  return h;
}
void main(){
  vec3 p = position; vec2 xz = (modelMatrix*vec4(p,1.)).xz;
  float h = wave(xz); p.z += h; vH = h;
  vec4 w = modelMatrix*vec4(p,1.); vW = w.xyz;
  gl_Position = projectionMatrix*viewMatrix*w;
}`
const FRAG = `
varying float vH; varying vec3 vW;
void main(){
  vec3 dx = dFdx(vW), dy = dFdy(vW); vec3 n = normalize(cross(dx,dy));
  vec3 L = normalize(vec3(.3,1.,.4));
  float diff = clamp(dot(n,L),0.,1.);
  float spec = pow(clamp(dot(reflect(-L,n), normalize(cameraPosition-vW)),0.,1.),40.);
  vec3 deep = vec3(.02,.12,.14), shallow = vec3(.11,.52,.5), foam = vec3(.85,1.,.95);
  vec3 c = mix(deep, shallow, clamp(vH*2.+.5,0.,1.)*diff);
  c += spec*.9 + smoothstep(.18,.32,vH)*foam*.35;
  float fog = smoothstep(6.,22.,length(vW-cameraPosition));
  gl_FragColor = vec4(mix(c, vec3(.024,.1,.12), fog),1.);
}`

export function mount(el: HTMLElement, opts: MountOptions): Mounted {
  const root = document.createElement('div')
  root.className = 'tp'
  root.innerHTML = `<style>${CSS}</style><canvas role="img" aria-label="3D pool of water. Click to make ripples."></canvas>
  <div class="tp-ui"><div class="tp-top"><span>Tidepool</span><span>Open-water swim club</span></div>
  <h2 class="tp-h">Get in.<br/>It’s lovely.</h2>
  <div class="tp-bot"><p>Dawn swims at the lido, all year round. Bring a cap; we bring the flask of tea.</p><span data-c>ripples 0</span></div></div>`
  el.appendChild(root)
  const canvas = root.querySelector('canvas')!
  const counter = root.querySelector<HTMLElement>('[data-c]')!

  let renderer: THREE.WebGLRenderer
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' }) }
  catch { return { destroy() { root.remove() } } }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
  renderer.setClearColor(0x061a1f)
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60)
  camera.position.set(0, 3.2, 7); camera.lookAt(0, 0, -1)

  const drops = Array.from({ length: MAX }, () => new THREE.Vector4(0, 0, -99, 0))
  const uniforms = { uT: { value: 0 }, uDrops: { value: drops } }
  const geo = new THREE.PlaneGeometry(30, 30, 180, 180)
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms })
  const water = new THREE.Mesh(geo, mat)
  water.rotation.x = -Math.PI / 2
  scene.add(water)

  // CPU copy of the wave so pads float on the same surface
  const waveAt = (x: number, z: number, t: number) => {
    const px = x, py = z // the shader samples world x/z too
    let h = Math.sin(px * 0.6 + t * 0.8) * 0.08 + Math.sin(py * 0.9 - t * 0.6) * 0.06 + Math.sin((px + py) * 1.7 + t * 1.3) * 0.03
    for (const d of drops) {
      const age = t - d.z; if (d.w <= 0 || age < 0) continue
      const r = Math.hypot(x - d.x, z - d.y); const front = age * 3.2
      h += Math.sin((r - front) * 5) * Math.exp(-Math.abs(r - front) * 1.4) * Math.exp(-age * 0.7) * 0.35 * d.w
    }
    return h
  }
  scene.add(new THREE.HemisphereLight(0xdfffee, 0x0a2a2a, 1.6))
  const padMat = new THREE.MeshStandardMaterial({ color: 0x5fa35a, roughness: 0.6 })
  const padGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.04, 28, 1, false, 0.4, Math.PI * 2 - 0.5)
  const pads = [[-2.2, 1.2], [1.8, 0.4], [3.1, -2.5], [-3.4, -1.8], [0.4, -3.6]].map(([x, z], i) => {
    const m = new THREE.Mesh(padGeo, padMat); m.position.set(x, 0, z); m.rotation.y = i * 1.3; m.scale.setScalar(0.8 + (i % 3) * 0.2); scene.add(m); return m
  })

  let di = 0, count = 0, time = 0
  // drops are stored in the shader's xz space (world x, world z) as x,y
  const drop = (x: number, z: number, strength = 1) => {
    drops[di].set(x, z, time, strength); di = (di + 1) % MAX
    count++; counter.textContent = `ripples ${count}`
  }
  const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2(); const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); const hit = new THREE.Vector3()
  const onDown = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    if (ray.ray.intersectPlane(plane, hit)) drop(hit.x, hit.z)
  }
  if (!opts.preview && !opts.reducedMotion) canvas.addEventListener('pointerdown', onDown)

  const frame = () => {
    uniforms.uT.value = time
    for (const p of pads) { p.position.y = waveAt(p.position.x, p.position.z, time) + 0.02; p.rotation.y += 0.001 }
    renderer.render(scene, camera)
  }
  const resize = () => {
    const w = root.clientWidth || 1, h = root.clientHeight || 1
    renderer.setSize(w, h, false); camera.aspect = w / h
    camera.fov = w < h ? 60 : 45
    camera.updateProjectionMatrix()
    if (opts.reducedMotion) frame()
  }
  const ro = new ResizeObserver(resize); ro.observe(root); resize()

  let raf = 0, last = performance.now(), auto = 0
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt
    if (opts.preview) { auto += dt; if (auto > 0.9) { auto = 0; drop((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 4 - 0.5) } }
    frame(); raf = requestAnimationFrame(loop)
  }
  if (opts.reducedMotion) { time = 4; frame() } else { drop(0, 0.5, 1); raf = requestAnimationFrame(loop) }

  return {
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); canvas.removeEventListener('pointerdown', onDown)
      geo.dispose(); mat.dispose(); padGeo.dispose(); padMat.dispose()
      renderer.dispose(); renderer.forceContextLoss(); root.remove()
    },
  }
}
