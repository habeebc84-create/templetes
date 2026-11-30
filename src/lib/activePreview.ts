// Only one gallery card runs a live preview at a time (WebGL contexts are limited).
type Listener = (id: string | null) => void
let active: string | null = null
const listeners = new Set<Listener>()
export const setActive = (id: string | null) => { active = id; listeners.forEach((l) => l(active)) }
export const release = (id: string) => { if (active === id) setActive(null) }
export const subscribeActive = (l: Listener) => { listeners.add(l); return () => { listeners.delete(l) } }
export const getActive = () => active
