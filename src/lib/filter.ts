export type Filterable = { name: string; category: string; tagline: string; tech: string[] }

/** Normalise free text for matching: lower case, trimmed, max 80 chars. */
export const normalise = (q: string) => q.toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 80)

export function filterTemplates<T extends Filterable>(list: T[], category: string | null, query: string): T[] {
  const q = normalise(query)
  return list.filter((t) => {
    if (category && t.category !== category) return false
    if (!q) return true
    const hay = `${t.name} ${t.category} ${t.tagline} ${t.tech.join(' ')}`.toLowerCase()
    return q.split(' ').every((word) => hay.includes(word))
  })
}
