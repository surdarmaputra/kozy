import { describe, expect, it } from 'vitest'
import { themeVars } from '../theme'

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.04045
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
}

function contrast(first: string, second: string): number {
  const a = luminance(first)
  const b = luminance(second)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

const MAIN_KEYS = [
  '--night',
  '--wall',
  '--roof',
  '--window-terisi',
  '--night-muted',
  '--primary-hover',
]

const ACCENT_KEYS = ['--lamp', '--lit', '--status-kosong-surface']

describe('themeVars', () => {
  it('ignores blank and malformed colours', () => {
    expect(themeVars()).toEqual({})
    expect(themeVars('', '   ')).toEqual({})
    expect(themeVars('red', '#fff')).toEqual({})
    expect(themeVars('#12345', '#1234567')).toEqual({})
    expect(themeVars('#gggggg', '#12345z')).toEqual({})
  })

  it('derives the main palette and darkens a light main until white text reads', () => {
    const vars = themeVars('#ffd873')
    expect(Object.keys(vars).sort()).toEqual([...MAIN_KEYS].sort())
    expect(vars['--night']).not.toBe('#ffd873')
    expect(contrast(vars['--night'], '#ffffff')).toBeGreaterThanOrEqual(4.5)
  })

  it('keeps a main colour that already meets the contrast rule', () => {
    expect(themeVars('#123b2f')['--night']).toBe('#123b2f')
  })

  it('derives the accent palette and lightens a dark accent until muted text reads', () => {
    const vars = themeVars(undefined, '#1c4d3e')
    expect(Object.keys(vars).sort()).toEqual([...ACCENT_KEYS].sort())
    expect(vars['--lamp']).not.toBe('#1c4d3e')
    expect(contrast(vars['--lamp'], '#354a35')).toBeGreaterThanOrEqual(4.5)
    expect(vars['--status-kosong-surface']).toBe(vars['--lamp'])
  })

  it('returns both palettes when both colours are set', () => {
    const vars = themeVars('#ffffff', '#000000')
    expect(Object.keys(vars)).toHaveLength(
      MAIN_KEYS.length + ACCENT_KEYS.length,
    )
    expect(contrast(vars['--night'], '#ffffff')).toBeGreaterThanOrEqual(4.5)
    expect(contrast(vars['--lamp'], '#354a35')).toBeGreaterThanOrEqual(4.5)
  })
})
