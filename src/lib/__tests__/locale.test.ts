import { describe, expect, it } from 'vitest'
import { resolveLocale } from '../i18n/locale'

describe('resolveLocale', () => {
  it('uses the main language when the URL has no locale prefix', () => {
    expect(resolveLocale(undefined, 'id')).toBe('id')
    expect(resolveLocale(undefined, 'en')).toBe('en')
  })

  it('returns the other language prefix', () => {
    expect(resolveLocale('en', 'id')).toBe('en')
    expect(resolveLocale('id', 'en')).toBe('id')
  })

  it('signals a redirect when the prefix equals the main language', () => {
    expect(resolveLocale('id', 'id')).toBeNull()
    expect(resolveLocale('en', 'en')).toBeNull()
  })

  it('throws not-found for an unknown prefix', () => {
    expect(() => resolveLocale('xx', 'id')).toThrow()
    expect(() => resolveLocale('fr', 'en')).toThrow()
  })
})
