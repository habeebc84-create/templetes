/**
 * Keystrike — typewriter writing-app hero (Frameloom, MIT).
 * Type on your own keyboard: every letter lands with its own slight tilt and
 * ink weight, the carriage steps along, a bell chimes near the margin. Tear
 * the sheet off, or ask for a prompt typed in red ribbon.
 *
 * Usage: import { mount } from './keystrike'; const t = mount(el, { preview: false, reducedMotion: false }); t.destroy();
 * No dependencies. Sound uses Web Audio and only starts after you type.
 */
export type MountOptions = { preview: boolean; reducedMotion: boolean }
export type Mounted = { destroy(): void }

const PROMPTS = [
  'Describe the room you grew up in, using only sounds.',
  'Write the letter you never posted. Keep it to six lines.',
  'A stranger returns something you lost. What is it?',
  'Begin with the weather. End with an apology.',
]

const CSS = `
.ks{position:absolute;inset:0;overflow:hidden;background:#2b2621;color:#f4ecdf;font-family:"Manrope Variable",system-ui,sans-serif;display:grid;grid-template-rows:auto 1fr auto}
.ks-top{display:flex;justify-content:space-between;align-items:center;padding:clamp(12px,3vw,28px);gap:12px}
.ks-top b{font-family:"Fraunces Variable",Georgia,serif;font-size:clamp(20px,2.6vw,30px);font-weight:600}
.ks-top span{font-size:13px;opacity:.75;max-width:34ch;text-align:right}
.ks-desk{position:relative;display:grid;place-items:start center;overflow:hidden;padding-top:2%}
.ks-carriage{position:relative;width:min(640px,88%);height:18px;border-radius:9px;background:linear-gradient(#5b524a,#3a332d);box-shadow:0 3px 0 #1b1714;z-index:2}
.ks-carriage i{position:absolute;top:-6px;width:4px;height:30px;background:#d8b26b;border-radius:2px;transition:left .08s steps(1)}
.ks-paper{position:relative;width:min(600px,82%);min-height:62%;margin-top:-6px;background:#fbf6ea;color:#262019;padding:28px 26px 40px;box-shadow:0 30px 60px #0008;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:clamp(13px,1.6vw,18px);line-height:1.7;white-space:pre-wrap;word-break:break-word;cursor:text;transition:transform .6s cubic-bezier(.5,0,.75,0),opacity .6s}
.ks-paper.tear{transform:translateY(-120%) rotate(-3deg);opacity:0}
.ks-paper:focus-within{outline:3px solid #d8b26b;outline-offset:4px}
.ks-paper span{display:inline-block;white-space:pre}
.ks-paper .red{color:#b3261e}
.ks-paper .caret{width:.6em;border-bottom:2px solid #262019;animation:ksb 1s steps(1) infinite}
@keyframes ksb{50%{opacity:0}}
.ks-paper textarea{position:absolute;inset:0;opacity:0;resize:none;border:0;background:transparent;color:transparent;caret-color:transparent;font:inherit;cursor:text}
.ks-hint{color:#262019aa;font-family:"Manrope Variable",system-ui,sans-serif;font-size:14px}
.ks-bar{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;padding:14px}
.ks-bar button{font:700 13px/1 "Manrope Variable",system-ui,sans-serif;border-radius:999px;padding:12px 16px;border:1.5px solid #f4ecdf66;background:transparent;color:#f4ecdf;cursor:pointer}
.ks-bar button:hover{border-color:#f4ecdf}
.ks-bar button:focus-visible{outline:3px solid #d8b26b;outline-offset:3px}
@media (prefers-reduced-motion: reduce){.ks-paper .caret{animation:none}}
`

type Ch = { c: string; rot: number; dy: number; ink: number; red: boolean }

export function mount(el: HTMLElement, opts: MountOptions): Mounted {
  const uid = Math.random().toString(36).slice(2, 8)
  const root = document.createElement('div')
  root.className = 'ks'
  root.innerHTML = `<style>${CSS}</style>
  <div class="ks-top"><b>Quire</b><span>A quiet writing app. No formatting, no feed, no going back to fix it.</span></div>
  <div class="ks-desk">
    <div class="ks-carriage" aria-hidden="true"><i data-car></i></div>
    <div class="ks-paper" data-paper>
      <div data-out aria-hidden="true"></div>
      <label for="ks-${uid}" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Type on the sheet</label>
      <textarea id="ks-${uid}" data-ta spellcheck="false" autocomplete="off" maxlength="900"></textarea>
    </div>
  </div>
  <div class="ks-bar"><button type="button" data-prompt>Give me a prompt</button><button type="button" data-tear>Tear off the sheet</button></div>`
  el.appendChild(root)

  const out = root.querySelector<HTMLElement>('[data-out]')!
  const ta = root.querySelector<HTMLTextAreaElement>('[data-ta]')!
  const car = root.querySelector<HTMLElement>('[data-car]')!
  const paper = root.querySelector<HTMLElement>('[data-paper]')!
  const bPrompt = root.querySelector<HTMLButtonElement>('[data-prompt]')!
  const bTear = root.querySelector<HTMLButtonElement>('[data-tear]')!

  const chars: Ch[] = []
  let audio: AudioContext | null = null
  let col = 0
  const timers: number[] = []

  const tone = (freq: number, dur: number, vol: number, type: OscillatorType = 'square') => {
    if (opts.preview || !audio) return
    const o = audio.createOscillator(), gn = audio.createGain()
    o.type = type; o.frequency.value = freq
    gn.gain.setValueAtTime(vol, audio.currentTime)
    gn.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur)
    o.connect(gn).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur)
  }

  const render = () => {
    const frag = document.createDocumentFragment()
    if (!chars.length) {
      const p = document.createElement('span'); p.className = 'ks-hint'; p.textContent = 'Click the sheet and start typing…'
      frag.appendChild(p)
    }
    for (const ch of chars) {
      if (ch.c === '\n') { frag.appendChild(document.createElement('br')); continue }
      const s = document.createElement('span')
      s.textContent = ch.c
      if (ch.red) s.className = 'red'
      if (!opts.reducedMotion) s.style.transform = `translateY(${ch.dy}px) rotate(${ch.rot}deg)`
      s.style.opacity = String(ch.ink)
      frag.appendChild(s)
    }
    const caret = document.createElement('span'); caret.className = 'caret'; caret.textContent = ' '
    frag.appendChild(caret)
    out.replaceChildren(frag)
    const lastNl = chars.map((c) => c.c).lastIndexOf('\n')
    col = chars.length - lastNl - 1
    car.style.left = `${Math.min(96, 4 + col * 1.9)}%`
  }

  const strike = (c: string, isRed = false) => {
    chars.push({ c, rot: (Math.random() - 0.5) * 3, dy: (Math.random() - 0.5) * 1.6, ink: 0.72 + Math.random() * 0.28, red: isRed })
    if (c === '\n') tone(180, 0.12, 0.05, 'sawtooth')
    else tone(900 + Math.random() * 300, 0.03, 0.04)
    render()
    if (col === 44) tone(2600, 0.6, 0.06, 'sine')
  }

  // the textarea mirrors what you type; we only read new characters from it
  let prevLen = 0
  const onInput = () => {
    if (!audio && !opts.preview) { try { audio = new AudioContext() } catch { audio = null } }
    const v = ta.value
    if (v.length > prevLen) { for (const c of v.slice(prevLen)) strike(c, false) }
    else if (v.length < prevLen) ta.value = chars.map((c) => c.c).join('') // no going back on a typewriter
    prevLen = ta.value.length
  }

  const typeOut = (text: string, isRed: boolean, speed = 45) => {
    let i = 0
    const step = () => {
      if (i >= text.length) return
      strike(text[i++], isRed)
      ta.value = chars.map((c) => c.c).join(''); prevLen = ta.value.length
      timers.push(window.setTimeout(step, speed + Math.random() * 40))
    }
    if (opts.reducedMotion) { for (const c of text) chars.push({ c, rot: 0, dy: 0, ink: 1, red: isRed }); render(); ta.value = chars.map((c) => c.c).join(''); prevLen = ta.value.length; return }
    step()
  }

  const onPrompt = () => {
    const p = PROMPTS[Math.floor(Math.random() * PROMPTS.length)]
    if (chars.length && chars[chars.length - 1].c !== '\n') strike('\n', true)
    typeOut(p + '\n', true)
    if (!opts.preview) ta.focus({ preventScroll: true })
  }
  const clearSheet = () => { chars.length = 0; ta.value = ''; prevLen = 0; render() }
  const onTear = () => {
    timers.splice(0).forEach(clearTimeout)
    tone(220, 0.25, 0.04, 'triangle')
    if (opts.reducedMotion) { clearSheet(); return }
    paper.classList.add('tear')
    timers.push(window.setTimeout(() => { clearSheet(); paper.classList.remove('tear') }, 650))
  }

  ta.addEventListener('input', onInput)
  bPrompt.addEventListener('click', onPrompt)
  bTear.addEventListener('click', onTear)
  render()

  let loopT = 0
  if (opts.preview) {
    ta.disabled = true
    const cycle = () => {
      clearSheet()
      typeOut('Dear Ines,\nthe kettle still whistles in F.', false, 55)
      loopT = window.setTimeout(() => { onPrompt(); loopT = window.setTimeout(cycle, 4200) }, 2600)
    }
    cycle()
  }

  return {
    destroy() {
      timers.splice(0).forEach(clearTimeout); clearTimeout(loopT)
      ta.removeEventListener('input', onInput)
      bPrompt.removeEventListener('click', onPrompt)
      bTear.removeEventListener('click', onTear)
      audio?.close().catch(() => {})
      root.remove()
    },
  }
}
