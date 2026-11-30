import { useEffect } from 'react'

export function About() {
  useEffect(() => { document.title = 'About · Frameloom' }, [])
  return (
    <div className="mx-auto max-w-3xl px-4 pt-14 sm:px-6">
      <h1 className="font-display text-[clamp(40px,6vw,72px)] font-light leading-none tracking-tight">About Frameloom</h1>
      <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted">
        <p>Frameloom is an original, open-source gallery of animated hero sections and landing pages. Each template is a single TypeScript file that you can read, copy, download and change.</p>
        <p>It was inspired by the public cinematic template galleries on the web, but it is not a copy of any of them: the code, the designs, the names, the writing and the visuals here were made for this project. No third-party template, preview video or image is included.</p>
        <p>Everything is free and released under the MIT licence. There are no accounts, no payments and no analytics. The waitlist and booking buttons inside the templates are demos and send nothing.</p>
        <h2 className="pt-4 font-display text-2xl text-paper">Accessibility</h2>
        <p>If your device asks for reduced motion, gallery cards stay still and each demo opens on a still frame, with an option to play it anyway. Every control can be reached with a keyboard.</p>
        <h2 className="pt-4 font-display text-2xl text-paper">Open source</h2>
        <p>Libraries: React, React Router, three.js, Lenis (all MIT), Tailwind CSS (MIT), and the fonts Fraunces, Manrope and JetBrains Mono (SIL Open Font Licence).</p>
      </div>
    </div>
  )
}
