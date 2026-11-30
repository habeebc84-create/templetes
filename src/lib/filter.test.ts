import { describe, it, expect } from 'vitest'
import { filterTemplates, normalise } from './filter'

const list = [
  { name: 'Orbitcan', category: '3D Website', tagline: 'A soda can', tech: ['three.js'] },
  { name: 'Gazeline', category: 'Hero Section', tagline: 'A character', tech: ['SVG'] },
  { name: 'Driftline', category: 'Landing Page', tagline: 'Night train', tech: ['Scroll progress'] },
]

describe('filterTemplates', () => {
  it('returns everything with no filter', () => expect(filterTemplates(list, null, '')).toHaveLength(3))
  it('filters by category', () => expect(filterTemplates(list, 'Hero Section', '').map((t) => t.name)).toEqual(['Gazeline']))
  it('searches name, tagline and tech, case-insensitively', () => {
    expect(filterTemplates(list, null, 'THREE').map((t) => t.name)).toEqual(['Orbitcan'])
    expect(filterTemplates(list, null, 'night train').map((t) => t.name)).toEqual(['Driftline'])
  })
  it('combines category and search', () => expect(filterTemplates(list, '3D Website', 'svg')).toHaveLength(0))
  it('normalises and caps long input', () => {
    expect(normalise('  A   B ')).toBe('a b')
    expect(normalise('x'.repeat(200))).toHaveLength(80)
  })
})
