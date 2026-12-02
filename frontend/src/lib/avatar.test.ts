import { describe, expect, it } from 'vitest'
import { AVATAR_COLORS, avatarFor } from './avatar'

describe('avatarFor', () => {
  it('uses the first character, upper-cased', () => {
    expect(avatarFor('teiyou').initial).toBe('T')
    expect(avatarFor('もぐ太').initial).toBe('も')
    expect(avatarFor('𠮷野').initial).toBe('𠮷')
  })

  it('gives the same color to the same name, whatever the case', () => {
    expect(avatarFor('Alice').color).toBe(avatarFor('alice').color)
    expect(AVATAR_COLORS).toContain(avatarFor('alice').color)
  })

  it('spreads names over more than one color', () => {
    const colors = new Set(['alice', 'bob', 'carol', 'dave', 'erin', 'frank'].map((n) => avatarFor(n).color))
    expect(colors.size).toBeGreaterThan(1)
  })

  it('falls back to a placeholder for an empty name', () => {
    expect(avatarFor('').initial).toBe('?')
  })
})
