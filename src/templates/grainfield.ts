/**
 * Grainfield — WebGL2 dither hero (Frameloom, MIT).
 * A slowly breathing noise planet rendered through a 4x4 ordered dither in two
 * inks. The pointer leaves a wake of hot grain that fades over a second.
 *
 * Usage: import { mount } from './grainfield'; const t = mount(el, { preview: false, reducedMotion: false }); t.destroy();
 * No dependencies (raw WebGL2). Falls back to a CSS gradient without WebGL2.
 */
export type MountOptions = { preview: boolean; reducedMotion: boolean }
export type Mounted = { destroy(): void }

const CSS = `
.gf{position:absolute;inset:0;overflow:hidden;background:#0b1410;color:#e9f5d0;font-family:"Manrope Variable",system-ui,sans-serif}
.gf canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.gf-fallback{position:absolute;inset:0;background:radial-gradient(circle at 60% 55%,#c6f26a 0 18%,#2f5a2c 40%,#0b1410 70%)}
.gf-ui{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;padding:clamp(14px,3.5vw,40px);pointer-events:none}
.gf-top{display:flex;justify-content:space-between;font:600 12px/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}
.gf-h{font-family:"Fraunces Variable",Georgia,serif;font-weight:300;font-size:clamp(34px,7.5vw,112px);line-height:.95;letter-spacing:-.02em;margin:0;max-width:11ch;text-shadow:0 2px 30px #0b1410}
.gf-h em{font-style:italic;color:#c6f26a}
.gf-bot{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap}
.gf-bot p{margin:0;max-width:34ch;font-size:clamp(12px,1.3vw,15px);line-height:1.5;color:#e9f5d0cc}
.gf-read{font:600 12px/1.4 "JetBrains Mono",ui-monospace,monospace;color:#c6f26a;text-align:right}
`

const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p*0.5+0.5; gl_Position = vec4(p,0.,1.); }`

const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform vec2 res; uniform float t; uniform vec3 trail[16];
float h(vec3 p){ p = fract(p*0.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p*=2.03; a*=.5; } return s; }
float bayer(vec2 c){ ivec2 q = ivec2(mod(c,4.));
  int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return float(m[q.y*4+q.x])/16.; }
void main(){
  float px = max(2.0, floor(res.y/260.));
  vec2 cell = floor(gl_FragCoord.xy/px);
  vec2 g = (cell*px)/res; vec2 a = vec2(res.x/res.y,1.);
  vec2 q = (g-vec2(.62,.48))*a;
  float r = length(q);
  float R = .36;
  float lum = 0.;
  if(r<R){
    float z = sqrt(R*R-r*r);
    vec3 nrm = normalize(vec3(q,z));
    vec3 L = normalize(vec3(-.5,.6,.7));
    float d = max(dot(nrm,L),0.);
    float tex = fbm(nrm*3.+vec3(t*.06,0.,t*.03));
    lum = d*(.55+.6*tex) + pow(1.-z/R,3.)*.25;
  } else {
    lum = .22*exp(-(r-R)*9.) + fbm(vec3(g*6.,t*.05))*.08;
  }
  float heat = 0.;
  for(int i=0;i<16;i++){ vec2 tp = (g-trail[i].xy)*a; heat += trail[i].z*exp(-dot(tp,tp)*900.); }
  lum += heat*.9;
  float th = bayer(cell + floor(heat*7.)*vec2(1.,2.));
  vec3 ink0 = vec3(.043,.078,.063), ink1 = vec3(.776,.949,.416), hot = vec3(1.,.55,.25);
  vec3 col = lum > th ? mix(ink1, hot, clamp(heat,0.,1.)) : ink0;
  o = vec4(col,1.);
}`

export function mount(el: HTMLElement, opts: MountOptions): Mounted {
  const root = document.createElement('div')
  root.className = 'gf'
  root.innerHTML = `<style>${CSS}</style>
  <canvas aria-hidden="true"></canvas>
  <div class="gf-ui">
    <div class="gf-top"><span>Fieldnote/AI</span><span>v2 · listening</span></div>
    <h2 class="gf-h">Signal, <em>out of</em> noise.</h2>
    <div class="gf-bot"><p>Field notes that summarise themselves. Record a meeting and get the three lines that actually mattered.</p><span class="gf-read" data-read>grain 0.00</span></div>
  </div>`
  el.appendChild(root)
  const canvas = root.querySelector('canvas')!
  const readout = root.querySelector<HTMLSpanElement>('[data-read]')!
  const gl = canvas.getContext('webgl2', { antialias: false, premultipliedAlpha: false })
  if (!gl) {
    canvas.remove()
    const fb = document.createElement('div'); fb.className = 'gf-fallback'
    root.prepend(fb)
    return { destroy() { root.remove() } }
  }

  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader')
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const uRes = gl.getUniformLocation(prog, 'res')
  const uT = gl.getUniformLocation(prog, 't')
  const uTrail = gl.getUniformLocation(prog, 'trail')

  const trail = new Float32Array(16 * 3)
  let head = 0
  let lastPush = 0
  const push = (x: number, y: number) => {
    trail[head * 3] = x; trail[head * 3 + 1] = y; trail[head * 3 + 2] = 1
    head = (head + 1) % 16
  }
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    const now = performance.now()
    if (now - lastPush < 16) return
    lastPush = now
    push((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height)
  }

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr))
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr))
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    gl.viewport(0, 0, w, h)
    gl.uniform2f(uRes, w, h)
  }
  const ro = new ResizeObserver(() => { resize(); if (opts.reducedMotion) draw(12) })
  ro.observe(canvas)
  resize()

  let raf = 0
  const t0 = performance.now()
  let last = t0
  const draw = (time: number) => {
    gl.uniform1f(uT, time)
    gl.uniform3fv(uTrail, trail)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    const time = (now - t0) / 1000
    if (opts.preview && now - lastPush > 30) {
      lastPush = now
      push(0.62 + Math.cos(time * 1.7) * 0.25, 0.48 + Math.sin(time * 2.3) * 0.22)
    }
    let sum = 0
    for (let i = 0; i < 16; i++) { trail[i * 3 + 2] = Math.max(0, trail[i * 3 + 2] - dt * 1.1); sum += trail[i * 3 + 2] }
    readout.textContent = `grain ${(sum / 16).toFixed(2)}`
    draw(time)
    raf = requestAnimationFrame(loop)
  }
  if (opts.reducedMotion) {
    draw(12)
  } else {
    if (!opts.preview) root.addEventListener('pointermove', onMove)
    raf = requestAnimationFrame(loop)
  }

  return {
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      root.removeEventListener('pointermove', onMove)
      gl.deleteBuffer(buf); gl.deleteProgram(prog)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      root.remove()
    },
  }
}
